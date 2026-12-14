import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';

import { InquiryResponse } from '../../models/inquiry.model';
import {
  InsuranceQuoteRequest,
  InsuranceType,
} from '../../models/insurance-quote.model';
import { InsuranceOffersService } from '../../services/insurance-offers.service';
import { AddressSectionComponent } from './address-section/address-section.component';
import { CitizenSectionComponent } from './citizen-section/citizen-section.component';
import { VehicleSectionComponent } from './vehicle-section/vehicle-section.component';

@Component({
  imports: [
    DecimalPipe,
    CitizenSectionComponent,
    AddressSectionComponent,
    VehicleSectionComponent,
  ],
  selector: 'app-inquiry-result',
  styleUrl: './inquiry-result.component.css',
  templateUrl: './inquiry-result.component.html',
})
export class InquiryResultComponent {
  readonly result = input.required<InquiryResponse>();

  private readonly insuranceOffersService = inject(InsuranceOffersService);
  private readonly router = inject(Router);

  readonly offers = this.insuranceOffersService.offers;
  readonly isConnecting = this.insuranceOffersService.isConnecting;
  readonly statuses = this.insuranceOffersService.statuses;
  readonly errorMessage = this.insuranceOffersService.errorMessage;
  readonly selectedInsuranceType = this.insuranceOffersService.selectedInsuranceType;
  readonly InsuranceType = InsuranceType;

  readonly selectedOffers = computed(() => {
    const type = this.selectedInsuranceType();

    return type === null
      ? []
      : this.offers().filter((offer) => offer.insuranceType === type);
  });

  readonly selectedInsuranceTypeLabel = computed(() => {
    switch (this.selectedInsuranceType()) {
      case InsuranceType.TPL:
        return 'Third Party (TPL)';
      case InsuranceType.Comprehensive:
        return 'Comprehensive';
      default:
        return '';
    }
  });

  readonly selectedStatus = computed(() => {
    const type = this.selectedInsuranceType();
    return type === null ? 'not-requested' : this.statuses()[type];
  });

  readonly canRequestQuotes = computed(() => {
    const sequenceNumber = this.result().vehicle.sequenceNumber?.trim();

    return (
      this.selectedInsuranceType() !== null &&
      !!sequenceNumber &&
      !this.isConnecting()
    );
  });

  onInsuranceTypeChange(value: string): void {
    const type = Number(value);

    if (type === InsuranceType.TPL || type === InsuranceType.Comprehensive) {
      this.selectedInsuranceType.set(type);
    }
  }

  requestQuotes(): void {
    const insuranceType = this.selectedInsuranceType();
    const sequenceNumber = this.result().vehicle.sequenceNumber?.trim();

    if (!insuranceType || !sequenceNumber || this.isConnecting()) {
      return;
    }

    const request: InsuranceQuoteRequest = {
      sequenceNumber,
      insuranceType,
    };

    void this.insuranceOffersService.requestQuotes(request);
  }

  cancel(): void {
    void this.router.navigateByUrl('/inquiry-form');
  }
}
