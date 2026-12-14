import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiResponse, InquiryRequest, InquiryResponse } from '../models/inquiry.model';

@Injectable({
  providedIn: 'root',
})
export class InquiryApiService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/v1/MotorInquiry';

  submitInquiry(payload: InquiryRequest): Observable<ApiResponse<InquiryResponse>> {
    const endpoint = `${this.apiUrl}/Inquiry`;

    return this.http.post<ApiResponse<InquiryResponse>>(endpoint, payload);
  }
}
