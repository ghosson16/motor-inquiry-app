import { Component, computed, inject, input, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { pastDateValidator, inquiryValidator } from './inquiry-form-validators';
import { InquiryService } from '../../services/inquiry.service';
import { InquiryRequest } from '../../models/inquiry.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { Router } from '@angular/router';


@Component({
  imports: [ReactiveFormsModule, LoadingSpinnerComponent],
  selector: 'app-inquiry-form',
  styleUrl: './inquiry-form.component.css',
  templateUrl: './inquiry-form.component.html',
})
export class InquiryFormComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private inquiryService = inject(InquiryService);
  private router = inject(Router);

  isNavigating = computed(() => !!this.router.currentNavigation());
  errorMessage = input<string | null>();

  inquiryForm = this.formBuilder.group(
    {
      nationalId: ['', [Validators.required, Validators.pattern('^[12][0-9]{9}$')]],
      dateOfBirth: ['', [Validators.required, pastDateValidator()]],
      inquiryType: ['sequence'],
      sequenceNumber: [''],
      plateNumbers: [''],
      plateLetters: [''],
    },
    { validators: [inquiryValidator] },
  );

  ngOnInit(): void {
    this.inquiryForm.valueChanges.subscribe(() => {
      if (this.errorMessage()) {
        this.errorMessage();
      }
    });

    this.inquiryForm.get('inquiryType')?.valueChanges.subscribe((type) => {
      if (type === 'sequence') {
        this.inquiryForm.get('plateNumbers')?.reset('');
        this.inquiryForm.get('plateLetters')?.reset('');
      } else if (type === 'plate') {
        this.inquiryForm.get('sequenceNumber')?.reset('');
      }
      this.inquiryForm.updateValueAndValidity;
    });
  }

  onSubmit() {
    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      return;
    }

    const formData = this.inquiryForm.value;

    const payload: InquiryRequest = {
      nationalId: formData.nationalId!,
      dateOfBirth: formData.dateOfBirth!,
      sequenceNumber: formData.sequenceNumber,
      plateNumbers: formData.plateNumbers,
      plateLetters: formData.plateLetters,
    };

    this.inquiryService.setPayload(payload);
    this.router.navigate(['result']);
  }
}
