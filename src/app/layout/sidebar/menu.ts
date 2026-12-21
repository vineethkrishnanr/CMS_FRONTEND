import { Role } from '../../core/auth/auth.model';

export interface MenuItem {
  label: string;
  path: string;
  icon: string; // SVG path data
}

export const ICONS = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  file: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h8',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  card: 'M2 6h20v12H2zM2 10h20M6 15h4',
  pill: 'M10.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7zM8.5 8.5l7 7',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
  flask: 'M9 3h6M10 3v6L4 19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-10V3M7 15h10',
  clipboard: 'M9 3h6v4H9zM7 5H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 14l2 2 4-4',
  tube: 'M14 3v11a4 4 0 0 1-8 0V3M5 3h10M6 11h8',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
};

export const MENU: Record<Role, MenuItem[]> = {
  ADMINISTRATOR: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: ICONS.grid },
    { label: 'Staff', path: '/admin/users', icon: ICONS.users },
    { label: 'Audit logs', path: '/admin/audit-logs', icon: ICONS.file },
  ],
  RECEPTIONIST: [
    { label: 'Appointments', path: '/reception/appointments', icon: ICONS.calendar },
    { label: 'Patients', path: '/reception/patients', icon: ICONS.user },
    { label: 'Billing', path: '/reception/bills', icon: ICONS.card },
  ],
  PHARMACIST: [
    { label: 'Prescriptions', path: '/pharmacy/prescriptions', icon: ICONS.clipboard },
    { label: 'Medicines', path: '/pharmacy/medicines', icon: ICONS.pill },
    { label: 'Stock batches', path: '/pharmacy/batches', icon: ICONS.box },
    { label: 'History', path: '/pharmacy/history', icon: ICONS.history },
  ],
  LAB_TECHNICIAN: [
    { label: 'Orders', path: '/lab/orders', icon: ICONS.clipboard },
    { label: 'Samples', path: '/lab/samples', icon: ICONS.tube },
    { label: 'Results', path: '/lab/results', icon: ICONS.flask },
    { label: 'Test list', path: '/lab/tests', icon: ICONS.list },
  ],
  DOCTOR: [
    { label: 'Queue', path: '/doctor/queue', icon: ICONS.list },
    { label: 'Consultations', path: '/doctor/consultations', icon: ICONS.clipboard },
  ], // your teammate adds the doctor links here
};