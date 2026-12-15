import { Routes } from '@angular/router';

export const RECEPTIONIST_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'appointments' },
  { path: 'appointments', loadComponent: () => import('./appointments/appointment-list/appointment-list').then((m) => m.AppointmentList) },
  { path: 'patients', loadComponent: () => import('./patients/patient-list/patient-list').then((m) => m.PatientList) },
  { path: 'bills', loadComponent: () => import('./billing/bill-list/bill-list').then((m) => m.BillList) },
];