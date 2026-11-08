import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiResponse, InquiryRequest, InquiryResponse } from '../models/inquiry.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class InquiryService {
  private apiUrl = 'http://localhost:5107/api/v1/MotorInquiry';
  private storedPayload: InquiryRequest | null = null;
  private errorMessage: string | null = null;

  private http = inject(HttpClient);

  setPayload(payload: InquiryRequest) {
    this.storedPayload = payload;
  }
  getPayload(): InquiryRequest | null {
    return this.storedPayload;
  }

  setErrorMessage(msg: string) {
    this.errorMessage = msg;
  }
  getErrorMessage(): string | null {
    return this.errorMessage;
  }

  submitInquiry(payload: InquiryRequest): Observable<ApiResponse<InquiryResponse>> {
    return this.http.post<ApiResponse<InquiryResponse>>(this.apiUrl + '/Inquiry', payload);
  }
}
