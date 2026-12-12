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

    sessionStorage.removeItem(this.storageKey);
  }

  private saveState(): void {
    const state: InquirySessionState = {
      payload: this.payload(),
      result: this.result(),
    };

    sessionStorage.setItem(this.storageKey, JSON.stringify(state));
  }

  private restoreState(): void {
    const savedState = sessionStorage.getItem(this.storageKey);

    if (!savedState) {
      return;
    }

    try {
      const state: InquirySessionState = JSON.parse(savedState);

      this.payload.set(state.payload);
      this.result.set(state.result);
    } catch {
      sessionStorage.removeItem(this.storageKey);
    }
  }
}
