import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';

import { InquiryResponse } from '../models/inquiry.model';
import { InquiryStateService } from '../services/inquiry-state.service';

export const inquiryResultResolver: ResolveFn<InquiryResponse | RedirectCommand> = () => {
  const inquiryState = inject(InquiryStateService);
  const router = inject(Router);

  const result = inquiryState.result();

  if (!result) {
    return new RedirectCommand(router.parseUrl('/inquiry-form'));
  }

  return result;
};
