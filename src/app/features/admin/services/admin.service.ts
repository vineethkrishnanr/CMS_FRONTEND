import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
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

  // Turns { search: 'anu', role: '' } into ?search=anu (empty values are skipped)
  private toParams(filters: object): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) {
        params = params.set(key, value);
      }
    }
    return params;
  }

  getUsers(filters: StaffFilters = {}): Observable<StaffUser[]> {
    return this.http.get<StaffUser[]>(`${this.url}/users/`, { params: this.toParams(filters) });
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
    return this.http.get<AuditLog[]>(`${this.url}/audit-logs/`, { params: this.toParams(filters) });
  }
}