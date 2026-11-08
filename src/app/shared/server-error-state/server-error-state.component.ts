import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-server-error-state',
  styleUrl: './server-error-state.component.css',
  templateUrl: './server-error-state.component.html',
})
export class ServerErrorStateComponent {
  private router = inject(Router);

  reload() {
    this.router.navigate(['/']);
  }
}
