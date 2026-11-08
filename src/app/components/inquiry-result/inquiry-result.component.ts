import { Component, input, signal } from '@angular/core';
import { ApiResponse, InquiryResponse } from '../../models/inquiry.model';
import { CitizenSectionComponent } from './citizen-section/citizen-section.component';
import { AddressSectionComponent } from './address-section/address-section.component';
import { VehicleSectionComponent } from './vehicle-section/vehicle-section.component';

@Component({
  imports: [CitizenSectionComponent, AddressSectionComponent, VehicleSectionComponent],
  selector: 'app-inquiry-result',
  styleUrl: './inquiry-result.component.css',
  templateUrl: './inquiry-result.component.html',
})
export class InquiryResultComponent {
  resultData = input.required<ApiResponse<InquiryResponse>>();
}
