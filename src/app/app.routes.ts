import { Routes } from '@angular/router';
import { inquiryErrorMessage, inquiryResultResolver } from './resolver/inquiry.resolver';
import { InquiryFormComponent } from './components/inquiry-form/inquiry-form.component';

export const routes: Routes = [
  {
    path: '',
    component: InquiryFormComponent,
  },
  {
    path: 'inquiry-form/:error-message',
    component: InquiryFormComponent,
    resolve: {
      errorMessage: inquiryErrorMessage,
    },
  },
  {
    path: 'result',
    loadComponent: () =>
      import('./components/inquiry-result/inquiry-result.component').then(
        (mod) => mod.InquiryResultComponent,
      ),
    resolve: {
      resultData: inquiryResultResolver,
    },
  },

  {
    path: 'server-error',
    loadComponent: () =>
      import('./shared/server-error-state/server-error-state.component').then(
        (mod) => mod.ServerErrorStateComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
