import { Routes } from '@angular/router';

export const ACCOUNT_ROUTES: Routes = [
  { path: 'profile', loadComponent: () => import('./profile/profile').then((m) => m.Profile) },
  { path: 'change-password', loadComponent: () => import('./change-password/change-password').then((m) => m.ChangePassword) },
];