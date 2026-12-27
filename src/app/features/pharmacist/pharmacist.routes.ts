import { Routes } from '@angular/router';

export const PHARMACIST_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'prescriptions' },
  { path: 'prescriptions', loadComponent: () => import('./dispensing/pending-prescriptions/pending-prescriptions').then((m) => m.PendingPrescriptions) },
  { path: 'prescriptions/:id/dispense', loadComponent: () => import('./dispensing/dispense-form/dispense-form').then((m) => m.DispenseForm) },
  { path: 'medicines', loadComponent: () => import('./medicines/medicine-list/medicine-list').then((m) => m.MedicineList) },
  { path: 'medicines/new', loadComponent: () => import('./medicines/medicine-form/medicine-form').then((m) => m.MedicineForm) },
  { path: 'medicines/:id/edit', loadComponent: () => import('./medicines/medicine-form/medicine-form').then((m) => m.MedicineForm) },
  { path: 'batches', loadComponent: () => import('./batches/batch-list/batch-list').then((m) => m.BatchList) },
  { path: 'batches/new', loadComponent: () => import('./batches/batch-form/batch-form').then((m) => m.BatchForm) },
  { path: 'batches/:id/edit', loadComponent: () => import('./batches/batch-form/batch-form').then((m) => m.BatchForm) },
  { path: 'history', loadComponent: () => import('./dispensing/dispensation-history/dispensation-history').then((m) => m.DispensationHistory) },
];