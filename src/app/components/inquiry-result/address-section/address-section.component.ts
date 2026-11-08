import { Component, input, model } from '@angular/core';
import { address } from '../../../models/inquiry.model';
import { AccordionCardComponent } from '../../../shared/accordion-card/accordion-card.component';

@Component({
  imports: [AccordionCardComponent],
  selector: 'app-address-section',
  styleUrl: './address-section.component.css',
  templateUrl: './address-section.component.html',
})
export class AddressSectionComponent {
  addressesData = input<address[] | undefined>();
}
