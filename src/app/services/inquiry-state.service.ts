import { Injectable, signal } from '@angular/core';
import { InquiryRequest, InquiryResponse } from '../models/inquiry.model';

@Injectable({
  providedIn: 'root',
})
export class InquiryStateService {
  readonly payload = signal<InquiryRequest | null>(null);
  readonly result = signal<InquiryResponse | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  setPayload(payload: InquiryRequest): void {
    this.payload.set(payload);
  }

  setResult(result: InquiryResponse | null): void {
    this.result.set(result);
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
  }
}
