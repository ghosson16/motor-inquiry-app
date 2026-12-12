import { Injectable, signal } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';

import {
  InsuranceQuote,
  InsuranceQuoteRequest,
  InsuranceType,
} from '../models/insurance-quote.model';

type QuoteRequestStatus = 'not-requested' | 'loading' | 'completed' | 'failed';

interface InsuranceSessionState {
  offers: InsuranceQuote[];
  statuses: Record<number, QuoteRequestStatus>;
  selectedInsuranceType: InsuranceType | null;
}

@Injectable({
  providedIn: 'root',
})
export class InsuranceOffersService {
  private readonly hubUrl = 'http://localhost:8080/hubs/insurance';
  private readonly storageKey = 'motor-insurance-offers';

  readonly offers = signal<InsuranceQuote[]>([]);

  readonly statuses = signal<Record<number, QuoteRequestStatus>>({
    [InsuranceType.TPL]: 'not-requested',
    [InsuranceType.Comprehensive]: 'not-requested',
  });

  readonly selectedInsuranceType = signal<InsuranceType | null>(null);

  readonly isConnecting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  private activeRequest: InsuranceType | null = null;
  private hubConnection: HubConnection;

  constructor() {
    this.restoreState();

    this.statuses.update((current) => {
      const updated = { ...current };

      for (const type of [InsuranceType.TPL, InsuranceType.Comprehensive]) {
        if (updated[type] === 'loading') {
          updated[type] = 'failed';
        }
      }

      return updated;
    });

    this.saveState();

    this.hubConnection = new HubConnectionBuilder()
      .withUrl(this.hubUrl)
      .withAutomaticReconnect()
      .build();

    this.hubConnection.on('ReceiveQuote', (quote: InsuranceQuote) => {
      this.offers.update((current) => [...current, quote]);
      this.saveState();
    });
  }

  async requestQuotes(request: InsuranceQuoteRequest): Promise<void> {
    const insuranceType = request.insuranceType as InsuranceType;

    if (this.activeRequest !== null) {
      return;
    }

    this.offers.set([]);
    this.selectedInsuranceType.set(insuranceType);

    this.activeRequest = insuranceType;
    this.isConnecting.set(true);
    this.errorMessage.set(null);

    this.statuses.update((current) => ({
      ...current,
      [insuranceType]: 'loading',
    }));

    this.saveState();

    try {
      if (this.hubConnection.state === HubConnectionState.Disconnected) {
        await this.hubConnection.start();
      }

      await this.hubConnection.invoke('RequestQuote', request);

      this.statuses.update((current) => ({
        ...current,
        [insuranceType]: 'completed',
      }));

      this.saveState();
    } catch (error) {
      console.error('SignalR error:', error);

      this.statuses.update((current) => ({
        ...current,
        [insuranceType]: 'failed',
      }));

      this.errorMessage.set('Unable to retrieve insurance quotes.');

      this.saveState();
    } finally {
      this.activeRequest = null;
      this.isConnecting.set(false);
    }
  }

  getStatus(type: InsuranceType): QuoteRequestStatus {
    return this.statuses()[type];
  }

  getOffers(type: InsuranceType): InsuranceQuote[] {
    return this.offers().filter((offer) => offer.insuranceType === type);
  }

  private saveState(): void {
    const state: InsuranceSessionState = {
      offers: this.offers(),
      statuses: this.statuses(),
      selectedInsuranceType: this.selectedInsuranceType(),
    };

    sessionStorage.setItem(this.storageKey, JSON.stringify(state));
  }

  private restoreState(): void {
    const savedState = sessionStorage.getItem(this.storageKey);

    if (!savedState) {
      return;
    }

    try {
      const state: InsuranceSessionState = JSON.parse(savedState);

      this.offers.set(state.offers ?? []);

      this.statuses.set({
        [InsuranceType.TPL]: 'not-requested',
        [InsuranceType.Comprehensive]: 'not-requested',
        ...state.statuses,
      });

      this.selectedInsuranceType.set(
        state.selectedInsuranceType ?? state.offers?.[0]?.insuranceType ?? null,
      );
    } catch {
      sessionStorage.removeItem(this.storageKey);
    }
  }

  clearState(): void {
    this.offers.set([]);

    this.statuses.set({
      [InsuranceType.TPL]: 'not-requested',
      [InsuranceType.Comprehensive]: 'not-requested',
    });

    this.selectedInsuranceType.set(null);
    this.errorMessage.set(null);
    this.activeRequest = null;
    this.isConnecting.set(false);

    sessionStorage.removeItem(this.storageKey);

    void this.disconnect();
  }

  async disconnect(): Promise<void> {
    if (this.hubConnection.state !== HubConnectionState.Disconnected) {
      await this.hubConnection.stop();
    }
  }
}
