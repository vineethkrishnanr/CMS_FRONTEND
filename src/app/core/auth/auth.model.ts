export type Role = 'ADMINISTRATOR' | 'RECEPTIONIST' | 'DOCTOR' | 'LAB_TECHNICIAN' | 'PHARMACIST';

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