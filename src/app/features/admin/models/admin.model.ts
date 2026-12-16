import { Role } from '../../../core/auth/auth.model';

export interface StaffUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: Role;
  phone: string;
  address: string;
  is_active: boolean;
  date_joined: string;
  last_login: string | null;
  consultation_fee: string | null; // only doctors have one
}

export interface StaffFilters {
  search?: string;
  role?: string;
  is_active?: string; // 'true' | 'false'
}

export interface StaffCreate {
  username: string;
  password: string;
  first_name: string;
  last_name: string;
  email: string;
  role: Role;
  phone: string;
  address: string;
  consultation_fee?: number; // doctors only
}

// Username, password and role cannot be changed after the account is created
export type StaffUpdate = Partial<Omit<StaffCreate, 'username' | 'password' | 'role'>>;

export interface DashboardStats {
  active_staff_by_role: Record<Role, number>;
  inactive_staff: number;
  total_patients: number;
  appointments_today: number;
  audit_events_today: number;
}

export interface AuditLog {
  id: number;
  user: number;
  username: string;
  role: Role;
  action: string;
  log_time: string;
}

export interface AuditFilters {
  search?: string;
  date_from?: string; // YYYY-MM-DD
  date_to?: string;
}