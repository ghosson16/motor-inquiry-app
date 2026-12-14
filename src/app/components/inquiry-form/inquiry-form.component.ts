import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

import { InquiryRequest } from '../../models/inquiry.model';
import { InquiryApiService } from '../../services/inquiry-api.service';
import { InquiryStateService } from '../../services/inquiry-state.service';
import { InsuranceOffersService } from '../../services/insurance-offers.service';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { inquiryValidator, pastDateValidator } from './inquiry-form-validators';

@Component({
  selector: 'app-inquiry-form',
  imports: [ReactiveFormsModule, LoadingSpinnerComponent],
  templateUrl: './inquiry-form.component.html',
  styleUrl: './inquiry-form.component.css',
})
export class InquiryFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly inquiryApi = inject(InquiryApiService);
  private readonly inquiryState = inject(InquiryStateService);
  private readonly insuranceOffers = inject(InsuranceOffersService);

  readonly isNavigating = computed(() => !!this.router.currentNavigation());
  readonly errorMessage = this.inquiryState.errorMessage;
  readonly isLoading = this.inquiryState.loading;

  readonly inquiryForm = this.formBuilder.group(
    {
      nationalId: ['', [Validators.required, Validators.pattern('^[12][0-9]{9}$')]],
      dateOfBirth: ['', [Validators.required, pastDateValidator()]],
      inquiryType: ['sequence'],
      sequenceNumber: [''],
      plateNumbers: [''],
      plateLetters: [''],
    },
    {
      validators: [inquiryValidator],
    },
  );

  ngOnInit(): void {
    this.inquiryState.clearState();
    this.insuranceOffers.clearState();

    this.inquiryForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.errorMessage()) {
        this.inquiryState.setErrorMessage(null);
      }
    });

    this.inquiryForm.controls.inquiryType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((type) => {
        if (type === 'sequence') {
          this.inquiryForm.controls.plateNumbers.reset('');
          this.inquiryForm.controls.plateLetters.reset('');
        } else if (type === 'plate') {
          this.inquiryForm.controls.sequenceNumber.reset('');
        }

        this.inquiryForm.updateValueAndValidity();
      });
  }

  onSubmit(): void {
    if (this.isLoading() || this.isNavigating()) {
      return;
    }

    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      return;
    }

    const formData = this.inquiryForm.getRawValue();
    const payload: InquiryRequest = {
      nationalId: formData.nationalId,
      dateOfBirth: formData.dateOfBirth,
      sequenceNumber: formData.sequenceNumber,
      plateNumbers: formData.plateNumbers,
      plateLetters: formData.plateLetters,
    };

    this.inquiryState.setPayload(payload);
    this.inquiryState.setResult(null);
    this.inquiryState.setErrorMessage(null);
    this.inquiryState.setLoading(true);

    this.inquiryApi
      .submitInquiry(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.inquiryState.setLoading(false);

          if (response.isSuccess && response.data) {
            this.inquiryState.setResult(response.data);
            void this.router.navigate(['/result']);
            return;
          }

          const message =
            response.errors?.filter(Boolean).join(' - ') ||
            response.message ||
            'No inquiry results found.';

          this.inquiryState.setErrorMessage(message);
        },
        error: (error: unknown) => {
          this.inquiryState.setLoading(false);

          if (error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500)) {
            void this.router.navigate(['/server-error']);
            return;
          }

          this.inquiryState.setErrorMessage(this.getErrorMessage(error));
        },
      });
  }

  private getErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse) || !this.isRecord(error.error)) {
      return 'An error occurred while processing your inquiry.';
    }

    const apiError = error.error;
    const errors = apiError['errors'];

    if (Array.isArray(errors)) {
      const messages = errors.filter(
        (message): message is string => typeof message === 'string' && message.trim().length > 0,
      );

      if (messages.length > 0) {
        return messages.join(' - ');
      }
    }

    for (const field of ['message', 'title']) {
      const message = apiError[field];

      if (typeof message === 'string' && message.trim().length > 0) {
        return message;
      }
    }

    return 'An error occurred while processing your inquiry.';
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
