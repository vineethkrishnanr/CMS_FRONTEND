import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { StaffFilters, StaffUser } from '../models/admin.model';

@Service()
export class AdminService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/admin`;

  getUsers(filters: StaffFilters = {}): Observable<StaffUser[]> {
    let params = new HttpParams();

    // Only send the filters that have a value
    for (const [key, value] of Object.entries(filters)) {
      if (value) {
        params = params.set(key, value);
      }
    }

    return this.http.get<StaffUser[]>(`${this.url}/users/`, { params });
  }
}