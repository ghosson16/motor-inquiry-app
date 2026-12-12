import { Routes } from '@angular/router';
import { inquiryResultResolver } from './resolver/inquiry.resolver';

export const routes: Routes = [
  {
    path: 'inquiry-form',
    loadComponent: () =>
      import('./components/inquiry-form/inquiry-form.component').then(
        (m) => m.InquiryFormComponent,
      ),
  },
  {
    path: 'result',
    loadComponent: () =>
      import('./components/inquiry-result/inquiry-result.component').then(
        (m) => m.InquiryResultComponent,
      ),
    resolve: {
      result: inquiryResultResolver,
    },
  },
  {
    path: 'server-error',
    loadComponent: () =>
      import('./shared/server-error-state/server-error-state.component').then(
        (m) => m.ServerErrorStateComponent,
      ),
  },
  {
    path: '',
    redirectTo: 'inquiry-form',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'inquiry-form',
  },
];
