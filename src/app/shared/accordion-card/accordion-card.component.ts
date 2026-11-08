import { Component, input, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-accordion-card',
  styleUrl: './accordion-card.component.css',
  templateUrl: './accordion-card.component.html',
})
export class AccordionCardComponent {
  title = input.required<string>();
  iconClass = input.required<string>();
  isOpen = signal<boolean>(true);

  toggle() {
    this.isOpen.update((v) => !v);
  }
}
