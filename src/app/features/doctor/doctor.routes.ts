import { Routes } from '@angular/router';

export const DOCTOR_ROUTES: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'queue' },
    { path: 'queue', loadComponent: () => import('./queue/queue').then((m) => m.Queue) },
    { path: 'consultations', loadComponent: () => import('./consultations/consultation-list/consultation-list').then((m) => m.ConsultationList) },
    { path: 'consultations/:id', loadComponent: () => import('./consultations/consultation-workspace/consultation-workspace').then((m) => m.ConsultationWorkspace) },
    { path: 'patients/:id/history', loadComponent: () => import('./patients/patient-history/patient-history').then((m) => m.PatientHistory) },
];