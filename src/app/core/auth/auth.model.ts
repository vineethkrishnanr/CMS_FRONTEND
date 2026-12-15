export type Role = 'ADMINISTRATOR' | 'RECEPTIONIST' | 'DOCTOR' | 'LAB_TECHNICIAN' | 'PHARMACIST';

export const ROLE_LABELS: Record<Role, string> = {
  ADMINISTRATOR: 'Administrator',
  RECEPTIONIST: 'Receptionist',
  DOCTOR: 'Doctor',
  LAB_TECHNICIAN: 'Lab technician',
  PHARMACIST: 'Pharmacist',
};
export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  role: Role;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}