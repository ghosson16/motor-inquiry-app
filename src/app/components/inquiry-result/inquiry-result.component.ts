import { Component, computed, inject, input } from '@angular/core';

import { InquiryResponse } from '../../models/inquiry.model';
import { CitizenSectionComponent } from './citizen-section/citizen-section.component';
import { AddressSectionComponent } from './address-section/address-section.component';
import { VehicleSectionComponent } from './vehicle-section/vehicle-section.component';
import { InsuranceOffersService } from '../../services/insurance-offers.service';
import { InsuranceQuoteRequest, InsuranceType } from '../../models/insurance-quote.model';

@Component({
  imports: [CitizenSectionComponent, AddressSectionComponent, VehicleSectionComponent],
  selector: 'app-inquiry-result',
  styleUrl: './inquiry-result.component.css',
  templateUrl: './inquiry-result.component.html',
})
export class InquiryResultComponent {
  result = input.required<InquiryResponse>();

  private insuranceOffersService = inject(InsuranceOffersService);

  readonly offers = this.insuranceOffersService.offers;
  readonly isConnecting = this.insuranceOffersService.isConnecting;
  readonly statuses = this.insuranceOffersService.statuses;
  readonly errorMessage = this.insuranceOffersService.errorMessage;

  readonly InsuranceType = InsuranceType;

  readonly selectedInsuranceType = computed(
    () =>
      this.insuranceOffersService.selectedInsuranceType() ??
      this.offers()[0]?.insuranceType ??
      null,
  );

  readonly selectedOffers = computed(() => {
    const type = this.selectedInsuranceType();

    if (type === null) {
      return [];
    }

    return this.offers().filter((offer) => offer.insuranceType === type);
  });

  readonly offersInsuranceType = computed(() => {
    return this.offers()[0]?.insuranceType ?? null;
  });

  onInsuranceTypeChange(value: string): void {
    this.insuranceOffersService.selectedInsuranceType.set(
      value ? (Number(value) as InsuranceType) : null,
    );
  }

  async requestQuotes(): Promise<void> {
    const insuranceType = this.selectedInsuranceType();

    if (insuranceType === null || this.isConnecting()) {
      return;
    }

    const request: InsuranceQuoteRequest = {
      sequenceNumber: this.result().vehicle.sequenceNumber,
      insuranceType,
    };

    await this.insuranceOffersService.requestQuotes(request);
  }

  getStatus(type: InsuranceType) {
    return this.statuses()[type];
  }
  
}
