import { Service } from '@angular/core';
import { LoginResponse, User } from './auth.model';

@Service()
export class TokenService {
  save(data: LoginResponse): void {
    localStorage.setItem('access', data.access);
    localStorage.setItem('refresh', data.refresh);
    localStorage.setItem('user', JSON.stringify(data.user));
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access');
  }

  saveAccessToken(access: string): void {
  localStorage.setItem('access', access);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refresh');
  }

  getUser(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  clear(): void {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
  }
}