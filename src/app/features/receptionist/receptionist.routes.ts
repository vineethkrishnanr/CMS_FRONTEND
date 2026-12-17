import { Routes } from '@angular/router';

export const RECEPTIONIST_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'appointments' },
  { path: 'appointments', loadComponent: () => import('./appointments/appointment-list/appointment-list').then((m) => m.AppointmentList) },
  { path: 'appointments/new', loadComponent: () => import('./appointments/appointment-book/appointment-book').then((m) => m.AppointmentBook) },
  { path: 'patients', loadComponent: () => import('./patients/patient-list/patient-list').then((m) => m.PatientList) },
  { path: 'patients/new', loadComponent: () => import('./patients/patient-form/patient-form').then((m) => m.PatientForm) },
  { path: 'patients/:id', loadComponent: () => import('./patients/patient-detail/patient-detail').then((m) => m.PatientDetail) },
  { path: 'patients/:id/edit', loadComponent: () => import('./patients/patient-form/patient-form').then((m) => m.PatientForm) },
  { path: 'bills', loadComponent: () => import('./billing/bill-list/bill-list').then((m) => m.BillList) },
  { path: 'bills/:id', loadComponent: () => import('./billing/bill-detail/bill-detail').then((m) => m.BillDetail) },
];