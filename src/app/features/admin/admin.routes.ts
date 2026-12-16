import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', loadComponent: () => import('./admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard) },
  { path: 'users', loadComponent: () => import('./users/user-list/user-list').then((m) => m.UserList) },
  { path: 'users/new', loadComponent: () => import('./users/user-form/user-form').then((m) => m.UserForm) },
  { path: 'users/:id/edit', loadComponent: () => import('./users/user-form/user-form').then((m) => m.UserForm) },
  { path: 'audit-logs', loadComponent: () => import('./audit-logs/audit-logs').then((m) => m.AuditLogs) },
];