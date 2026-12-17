import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { toParams } from '../../../shared/utils/http-params';
import {
  AuditFilters,
  AuditLog,
  DashboardStats,
  StaffCreate,
  StaffFilters,
  StaffUpdate,
  StaffUser,
} from '../models/admin.model';

@Service()
export class AdminService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/admin`;

  getUsers(filters: StaffFilters = {}): Observable<StaffUser[]> {
    return this.http.get<StaffUser[]>(`${this.url}/users/`, { params: toParams(filters) });
  }

  getUser(id: number): Observable<StaffUser> {
    return this.http.get<StaffUser>(`${this.url}/users/${id}/`);
  }

  createUser(data: StaffCreate): Observable<StaffUser> {
    return this.http.post<StaffUser>(`${this.url}/users/`, data);
  }

  updateUser(id: number, data: StaffUpdate): Observable<StaffUser> {
    return this.http.patch<StaffUser>(`${this.url}/users/${id}/`, data);
  }

  setActive(id: number, active: boolean): Observable<StaffUser> {
    const action = active ? 'activate' : 'deactivate';
    return this.http.post<StaffUser>(`${this.url}/users/${id}/${action}/`, {});
  }

  resetPassword(id: number, newPassword: string): Observable<{ detail: string }> {
    return this.http.post<{ detail: string }>(`${this.url}/users/${id}/reset-password/`, {
      new_password: newPassword,
    });
  }

  getDashboard(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.url}/dashboard/`);
  }

  getAuditLogs(filters: AuditFilters = {}): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(`${this.url}/audit-logs/`, { params: toParams(filters) });
  }
}