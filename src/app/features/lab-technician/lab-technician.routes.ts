import { Routes } from '@angular/router';

export const LAB_TECHNICIAN_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'orders' },
  { path: 'orders', loadComponent: () => import('./orders/order-queue/order-queue').then((m) => m.OrderQueue) },
  { path: 'samples', loadComponent: () => import('./samples/sample-list/sample-list').then((m) => m.SampleList) },
  { path: 'results', loadComponent: () => import('./results/result-list/result-list').then((m) => m.ResultList) },
  { path: 'tests', loadComponent: () => import('./tests/test-list/test-list').then((m) => m.TestList) },
];