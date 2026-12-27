import { Routes } from '@angular/router';

export const LAB_TECHNICIAN_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'orders' },
  { path: 'orders', loadComponent: () => import('./orders/order-queue/order-queue').then((m) => m.OrderQueue) },
  { path: 'orders/:id/collect', loadComponent: () => import('./samples/sample-collect/sample-collect').then((m) => m.SampleCollect) },
  { path: 'orders/:id/result', loadComponent: () => import('./results/result-entry/result-entry').then((m) => m.ResultEntry) },
  { path: 'samples', loadComponent: () => import('./samples/sample-list/sample-list').then((m) => m.SampleList) },
  { path: 'results', loadComponent: () => import('./results/result-list/result-list').then((m) => m.ResultList) },
  { path: 'results/:id', loadComponent: () => import('./results/result-detail/result-detail').then((m) => m.ResultDetail) },
  { path: 'tests', loadComponent: () => import('./tests/test-list/test-list').then((m) => m.TestList) },
  { path: 'tests/new', loadComponent: () => import('./tests/test-form/test-form').then((m) => m.TestForm) },
  { path: 'tests/:id/edit', loadComponent: () => import('./tests/test-form/test-form').then((m) => m.TestForm) },
];