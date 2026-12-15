import { Routes } from '@angular/router';

export const PHARMACIST_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'prescriptions' },
  { path: 'prescriptions', loadComponent: () => import('./dispensing/pending-prescriptions/pending-prescriptions').then((m) => m.PendingPrescriptions) },
  { path: 'medicines', loadComponent: () => import('./medicines/medicine-list/medicine-list').then((m) => m.MedicineList) },
  { path: 'batches', loadComponent: () => import('./batches/batch-list/batch-list').then((m) => m.BatchList) },
  { path: 'history', loadComponent: () => import('./dispensing/dispensation-history/dispensation-history').then((m) => m.DispensationHistory) },
];