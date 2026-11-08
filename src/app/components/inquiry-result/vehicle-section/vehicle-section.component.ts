import { Component, input, model } from '@angular/core';
import { AccordionCardComponent } from '../../../shared/accordion-card/accordion-card.component';
import { vehicle } from '../../../models/inquiry.model';

@Component({
  imports: [AccordionCardComponent],
  selector: 'app-vehicle-section',
  styleUrl: './vehicle-section.component.css',
  templateUrl: './vehicle-section.component.html',
})
export class VehicleSectionComponent {
  vehicleData = input<vehicle | undefined>();
}
