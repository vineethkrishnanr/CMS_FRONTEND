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