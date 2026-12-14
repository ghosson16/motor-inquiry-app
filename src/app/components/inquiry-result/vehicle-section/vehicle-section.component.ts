import { Component, input } from '@angular/core';
import { AccordionCardComponent } from '../../../shared/accordion-card/accordion-card.component';
import { Vehicle } from '../../../models/inquiry.model';

@Component({
  imports: [AccordionCardComponent],
  selector: 'app-vehicle-section',
  styleUrl: './vehicle-section.component.css',
  templateUrl: './vehicle-section.component.html',
})
export class VehicleSectionComponent {
  vehicleData = input<Vehicle | undefined>();
}
