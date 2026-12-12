import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, InquiryRequest, InquiryResponse } from '../models/inquiry.model';

@Injectable({
  providedIn: 'root',
})
export class InquiryApiService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/v1/MotorInquiry';

  submitInquiry(payload: InquiryRequest): Observable<ApiResponse<InquiryResponse>> {
    return this.http.post<ApiResponse<InquiryResponse>>(`${this.apiUrl}/Inquiry`, payload);
  }
}
