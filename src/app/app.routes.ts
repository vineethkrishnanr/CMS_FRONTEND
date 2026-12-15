import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth-guard';
import { Role } from './core/auth/auth.model';
import { roleGuard } from './core/auth/role-guard';
import { AUTH_ROUTES } from './features/auth/auth.routes';

// A section that only one role can open
const section = (path: string, role: Role, loadChildren: () => Promise<Routes>) => ({
  path,
  canActivate: [roleGuard],
  data: { roles: [role] },
  loadChildren,
});

export const routes: Routes = [
  ...AUTH_ROUTES,
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', loadComponent: () => import('./features/home/home').then((m) => m.Home) },
      {
        path: 'account',
        loadChildren: () => import('./features/account/account.routes').then((m) => m.ACCOUNT_ROUTES),
      },
      section('admin', 'ADMINISTRATOR', () =>
        import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES)),
      section('reception', 'RECEPTIONIST', () =>
        import('./features/receptionist/receptionist.routes').then((m) => m.RECEPTIONIST_ROUTES)),
      section('pharmacy', 'PHARMACIST', () =>
        import('./features/pharmacist/pharmacist.routes').then((m) => m.PHARMACIST_ROUTES)),
      section('lab', 'LAB_TECHNICIAN', () =>
        import('./features/lab-technician/lab-technician.routes').then((m) => m.LAB_TECHNICIAN_ROUTES)),
      section('doctor', 'DOCTOR', () =>
        import('./features/doctor/doctor.routes').then((m) => m.DOCTOR_ROUTES)),
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found/not-found').then((m) => m.NotFound),
  },
];