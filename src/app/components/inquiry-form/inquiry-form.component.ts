import { Component, computed, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { pastDateValidator, inquiryValidator } from './inquiry-form-validators';
import { InquiryRequest } from '../../models/inquiry.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { InquiryApiService } from '../../services/inquiry-api.service';
import { InquiryStateService } from '../../services/inquiry-state.service';
import { InsuranceOffersService } from '../../services/insurance-offers.service';

@Component({
  imports: [ReactiveFormsModule, LoadingSpinnerComponent],
  selector: 'app-inquiry-form',
  styleUrl: './inquiry-form.component.css',
  templateUrl: './inquiry-form.component.html',
})
export class InquiryFormComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  private inquiryApi = inject(InquiryApiService);
  private inquiryState = inject(InquiryStateService);
  private insuranceOffers = inject(InsuranceOffersService);

  isNavigating = computed(() => !!this.router.currentNavigation());

  errorMessage = this.inquiryState.errorMessage;
  isLoading = this.inquiryState.loading;

  inquiryForm = this.formBuilder.group(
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

    this.inquiryForm
      .get('inquiryType')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((type) => {
        if (type === 'sequence') {
          this.inquiryForm.get('plateNumbers')?.reset('');
          this.inquiryForm.get('plateLetters')?.reset('');
        } else if (type === 'plate') {
          this.inquiryForm.get('sequenceNumber')?.reset('');
        }

        this.inquiryForm.updateValueAndValidity();
      });
  }

  private getErrorMessage(err: any): string {
    const apiError = err?.error;

    if (Array.isArray(apiError?.errors) && apiError.errors.length > 0) {
      return apiError.errors.join(' - ');
    }

    if (typeof apiError?.message === 'string' && apiError.message.trim()) {
      return apiError.message;
    }

    if (typeof apiError?.title === 'string' && apiError.title.trim()) {
      return apiError.title;
    }

    return 'An error occurred while processing your inquiry.';
  }

  onSubmit(): void {
    if (this.isLoading()) {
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
            this.router.navigate(['/result']);
            return;
          }

          const message =
            response.errors?.join(' - ') || response.message || 'No inquiry results found.';

          this.inquiryState.setErrorMessage(message);
        },

        error: (err) => {
          this.inquiryState.setLoading(false);

          if (err.status === 0 || err.status >= 500) {
            this.router.navigate(['/server-error']);
            return;
          }

          this.inquiryState.setErrorMessage(this.getErrorMessage(err));
        },
      });
  }
}
