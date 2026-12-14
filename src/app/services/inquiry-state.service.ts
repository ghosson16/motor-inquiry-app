import { Injectable, signal } from '@angular/core';

import { InquiryRequest, InquiryResponse } from '../models/inquiry.model';

interface InquirySessionState {
  payload: InquiryRequest | null;
  result: InquiryResponse | null;
}

@Injectable({
  providedIn: 'root',
})
export class InquiryStateService {
  private readonly storageKey = 'motor-inquiry-state';

  readonly payload = signal<InquiryRequest | null>(null);
  readonly result = signal<InquiryResponse | null>(null);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.restoreState();
  }

  setPayload(payload: InquiryRequest): void {
    this.payload.set(payload);
    this.saveState();
  }

  setResult(result: InquiryResponse | null): void {
    this.result.set(result);
    this.saveState();
  }

  setLoading(loading: boolean): void {
    this.loading.set(loading);
  }

  setErrorMessage(message: string | null): void {
    this.errorMessage.set(message);
  }

  clearState(): void {
    this.payload.set(null);
    this.result.set(null);
    this.loading.set(false);
    this.errorMessage.set(null);

    this.removeStoredState();
  }

  private saveState(): void {
    const state: InquirySessionState = {
      payload: this.payload(),
      result: this.result(),
    };

    try {
      sessionStorage.setItem(this.storageKey, JSON.stringify(state));
    } catch (error) {
      console.warn('Unable to save inquiry session state:', error);
    }
  }

  private restoreState(): void {
    let savedState: string | null;

    try {
      savedState = sessionStorage.getItem(this.storageKey);
    } catch (error) {
      console.warn('Unable to read inquiry session state:', error);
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

      this.payload.set(parsedState.payload);
      this.result.set(parsedState.result);
    } catch {
      this.removeStoredState();
    }
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private isSessionState(value: unknown): value is InquirySessionState {
    if (!this.isRecord(value)) {
      return false;
    }

    if (!('payload' in value) || !('result' in value)) {
      return false;
    }

    const payload = value['payload'];
    const result = value['result'];

    return (
      (payload === null || this.isRecord(payload)) && (result === null || this.isRecord(result))
    );
  }

  private removeStoredState(): void {
    try {
      sessionStorage.removeItem(this.storageKey);
    } catch (error) {
      console.warn('Unable to remove inquiry session state:', error);
    }
  }
}
