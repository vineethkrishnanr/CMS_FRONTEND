import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ChangePasswordRequest, MyProfile } from '../models/account.model';

@Service()
export class AccountService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/admin`;

  getProfile(): Observable<MyProfile> {
    return this.http.get<MyProfile>(`${this.url}/me/`);
  }

  changePassword(data: ChangePasswordRequest): Observable<{ detail: string }> {
    return this.http.post<{ detail: string }>(`${this.url}/change-password/`, data);
  }
}