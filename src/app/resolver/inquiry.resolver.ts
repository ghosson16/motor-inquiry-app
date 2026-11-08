import { ActivatedRoute, RedirectCommand, ResolveFn, Router } from '@angular/router';
import { ApiResponse, InquiryResponse } from '../models/inquiry.model';
import { inject } from '@angular/core';
import { InquiryService } from '../services/inquiry.service';
import { catchError, of } from 'rxjs';

export const inquiryResultResolver: ResolveFn<
  ApiResponse<InquiryResponse> | RedirectCommand | null | Promise<boolean>
> = (route, state) => {
  const inquiryService = inject(InquiryService);
  const router = inject(Router);

  const payload = inquiryService.getPayload();
  if (!payload) {
    router.navigate(['/inquiry-form']);
    return of(null);
  }

  return inquiryService.submitInquiry(payload).pipe(
    catchError((err) => {
      if (err.status >= 500 || err.status === 0 || err.status === 401) {
        return of(new RedirectCommand(router.parseUrl('/server-error')));
      } else {
        const errorResponse = err.error;
        let errorMessage = errorResponse.errors
          ? Array.isArray(errorResponse.errors)
            ? errorResponse.errors.join(' - ')
            : errorResponse.errors
          : 'error';

          inquiryService.setErrorMessage(errorMessage);

        return of(router.navigate(['/inquiry-form', errorMessage]));
      }
    }),
  );
};

export const inquiryErrorMessage: ResolveFn<string | null> = (route) => {
  return route.paramMap.get('error-message');
};
