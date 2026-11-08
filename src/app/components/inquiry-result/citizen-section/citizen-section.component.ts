import { Component, input, model } from '@angular/core';
import { citizen } from '../../../models/inquiry.model';
import { AccordionCardComponent } from '../../../shared/accordion-card/accordion-card.component';

@Component({
  imports: [AccordionCardComponent],
  selector: 'app-citizen-section',
  styleUrl: './citizen-section.component.css',
  templateUrl: './citizen-section.component.html',
})
export class CitizenSectionComponent {
  citizenData = input<citizen | undefined>();
}
