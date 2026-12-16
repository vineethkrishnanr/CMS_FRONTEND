import { Role } from '../../../core/auth/auth.model';

export interface MyProfile {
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
  consultation_fee: string | null; // doctors only
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}