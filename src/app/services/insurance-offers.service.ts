import { Injectable, signal } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';

import {
  InsuranceQuote,
  InsuranceQuoteRequest,
  InsuranceType,
} from '../models/insurance-quote.model';

type QuoteRequestStatus = 'not-requested' | 'loading' | 'completed' | 'failed';

type SignalRConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

interface InsuranceSessionState {
  offers: InsuranceQuote[];
  statuses: Record<number, QuoteRequestStatus>;
  selectedInsuranceType: InsuranceType | null;
}

interface ActiveRequest {
  id: number;
  insuranceType: InsuranceType;
}

@Injectable({
  providedIn: 'root',
})
export class InsuranceOffersService {
  private readonly hubUrl = 'http://localhost:8080/hubs/insurance';
  private readonly storageKey = 'motor-insurance-offers';

  private readonly insuranceTypes = [InsuranceType.TPL, InsuranceType.Comprehensive];

  readonly offers = signal<InsuranceQuote[]>([]);

  readonly statuses = signal<Record<number, QuoteRequestStatus>>(this.createInitialStatuses());

  readonly selectedInsuranceType = signal<InsuranceType | null>(null);

  readonly connectionStatus = signal<SignalRConnectionStatus>('disconnected');
  readonly isConnecting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  private activeRequest: ActiveRequest | null = null;
  private requestSequence = 0;

  private readonly hubConnection: HubConnection;

  private connectionOperation: Promise<void> = Promise.resolve();

  constructor() {
    this.restoreState();
    this.recoverInterruptedRequests();
    this.saveState();

    this.hubConnection = new HubConnectionBuilder()
      .withUrl(this.hubUrl)
      .withAutomaticReconnect()
      .build();

    this.registerConnectionEvents();
    this.registerHubEvents();
  }

  async requestQuotes(request: InsuranceQuoteRequest): Promise<void> {
    const insuranceType = request.insuranceType;

    if (!this.isInsuranceType(insuranceType)) {
      this.errorMessage.set('Invalid insurance type.');
      return;
    }

    if (this.activeRequest !== null) {
      return;
    }

    const requestId = ++this.requestSequence;

    this.activeRequest = {
      id: requestId,
      insuranceType,
    };

    this.offers.set([]);
    this.selectedInsuranceType.set(insuranceType);
    this.errorMessage.set(null);
    this.isConnecting.set(true);

    this.statuses.set({
      ...this.createInitialStatuses(),
      [insuranceType]: 'loading',
    });

    this.saveState();

    try {
      await this.ensureConnected();

      if (!this.isCurrentRequest(requestId)) {
        return;
      }

      await this.hubConnection.invoke('RequestQuote', request);

      if (!this.isCurrentRequest(requestId)) {
        return;
      }

      this.statuses.update((current) => ({
        ...current,
        [insuranceType]: 'completed',
      }));

      this.saveState();
    } catch (error) {
      if (!this.isCurrentRequest(requestId)) {
        return;
      }

      console.error('SignalR error:', error);

      this.statuses.update((current) => ({
        ...current,
        [insuranceType]: 'failed',
      }));

      this.errorMessage.set('Unable to retrieve insurance quotes.');

      this.saveState();
    } finally {
      if (this.isCurrentRequest(requestId)) {
        this.activeRequest = null;
        this.isConnecting.set(false);
      }
    }
  }

  getStatus(type: InsuranceType): QuoteRequestStatus {
    return this.statuses()[type];
  }

  getOffers(type: InsuranceType): InsuranceQuote[] {
    return this.offers().filter((offer) => offer.insuranceType === type);
  }

  clearState(): void {
    // Invalidate any pending request before clearing the state.
    this.requestSequence++;
    this.activeRequest = null;

    this.offers.set([]);
    this.statuses.set(this.createInitialStatuses());
    this.selectedInsuranceType.set(null);

    this.isConnecting.set(false);
    this.errorMessage.set(null);

    this.removeStoredState();

    // Queue the disconnect so a new connection cannot start
    // before the previous connection operation has finished.
    void this.disconnect();
  }

  async disconnect(): Promise<void> {
    await this.runConnectionOperation(async () => {
      if (this.hubConnection.state !== HubConnectionState.Disconnected) {
        await this.hubConnection.stop();
      }

      this.connectionStatus.set('disconnected');
    });
  }

  private registerConnectionEvents(): void {
    this.hubConnection.onreconnecting(() => {
      this.connectionStatus.set('reconnecting');
    });

    this.hubConnection.onreconnected(() => {
      this.connectionStatus.set('connected');
    });

    this.hubConnection.onclose(() => {
      this.connectionStatus.set('disconnected');
    });
  }

  private registerHubEvents(): void {
    this.hubConnection.on('ReceiveQuote', (quote: InsuranceQuote) => {
      const currentRequest = this.activeRequest;

      if (!currentRequest) {
        return;
      }

      if (quote.insuranceType !== currentRequest.insuranceType) {
        return;
      }

      this.offers.update((current) => [...current, quote]);
      this.saveState();
    });
  }

  private async ensureConnected(): Promise<void> {
    await this.runConnectionOperation(async () => {
      if (this.hubConnection.state === HubConnectionState.Connected) {
        this.connectionStatus.set('connected');
        return;
      }

      if (this.hubConnection.state !== HubConnectionState.Disconnected) {
        throw new Error('SignalR connection is not ready.');
      }

      this.connectionStatus.set('connecting');

      try {
        await this.hubConnection.start();
        this.connectionStatus.set('connected');
      } catch (error) {
        this.connectionStatus.set('disconnected');
        throw error;
      }
    });
  }

  private runConnectionOperation(operation: () => Promise<void>): Promise<void> {
    const nextOperation = this.connectionOperation.then(operation, operation);

    this.connectionOperation = nextOperation.catch(() => undefined);

    return nextOperation;
  }

  private isCurrentRequest(requestId: number): boolean {
    return this.activeRequest?.id === requestId;
  }

  private createInitialStatuses(): Record<number, QuoteRequestStatus> {
    return {
      [InsuranceType.TPL]: 'not-requested',
      [InsuranceType.Comprehensive]: 'not-requested',
    };
  }

  private recoverInterruptedRequests(): void {
    this.statuses.update((current) => {
      const updated = { ...current };

      for (const type of this.insuranceTypes) {
        if (updated[type] === 'loading') {
          updated[type] = 'failed';
        }
      }

      return updated;
    });
  }

  private isInsuranceType(value: number): value is InsuranceType {
    return this.insuranceTypes.includes(value as InsuranceType);
  }

  private isQuote(value: unknown): value is InsuranceQuote {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const quote = value as Record<string, unknown>;

    return (
      typeof quote['companyId'] === 'number' &&
      typeof quote['companyName'] === 'string' &&
      this.isInsuranceType(Number(quote['insuranceType'])) &&
      typeof quote['price'] === 'number'
    );
  }

  private isSessionState(value: unknown): value is InsuranceSessionState {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const state = value as Record<string, unknown>;

    if (!Array.isArray(state['offers']) || !state['offers'].every((offer) => this.isQuote(offer))) {
      return false;
    }

    if (!state['statuses'] || typeof state['statuses'] !== 'object') {
      return false;
    }

    const statuses = state['statuses'] as Record<string, unknown>;

    const validStatuses: QuoteRequestStatus[] = ['not-requested', 'loading', 'completed', 'failed'];

    const statusesAreValid = this.insuranceTypes.every((type) =>
      validStatuses.includes(statuses[type] as QuoteRequestStatus),
    );

    const selectedType = state['selectedInsuranceType'];

    return (
      statusesAreValid && (selectedType === null || this.isInsuranceType(Number(selectedType)))
    );
  }

  private saveState(): void {
    const state: InsuranceSessionState = {
      offers: this.offers(),
      statuses: this.statuses(),
      selectedInsuranceType: this.selectedInsuranceType(),
    };

    try {
      sessionStorage.setItem(this.storageKey, JSON.stringify(state));
    } catch (error) {
      console.warn('Unable to save insurance session state:', error);
    }
  }

  private restoreState(): void {
    let savedState: string | null;

    try {
      savedState = sessionStorage.getItem(this.storageKey);
    } catch (error) {
      console.warn('Unable to read insurance session state:', error);
      return;
    }

    if (!savedState) {
      return;
    }

    try {
      const parsedState: unknown = JSON.parse(savedState);

      if (!this.isSessionState(parsedState)) {
        this.removeStoredState();
        return;
      }

      this.offers.set(parsedState.offers);

      this.statuses.set({
        ...this.createInitialStatuses(),
        ...parsedState.statuses,
      });

      this.selectedInsuranceType.set(
        parsedState.selectedInsuranceType ?? parsedState.offers[0]?.insuranceType ?? null,
      );
    } catch {
      this.removeStoredState();
    }
  }

  private removeStoredState(): void {
    try {
      sessionStorage.removeItem(this.storageKey);
    } catch (error) {
      console.warn('Unable to remove insurance session state:', error);
    }
  }
}
