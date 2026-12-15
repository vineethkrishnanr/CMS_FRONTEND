import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, User } from './auth.model';
import { TokenService } from './token.service';

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private tokens = inject(TokenService);

  private user = signal<User | null>(this.tokens.getUser());
  readonly currentUser = this.user.asReadonly();

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login/`, credentials)
      .pipe(
        tap((response) => {
          this.tokens.save(response);
          this.user.set(response.user);
        }),
      );
  }

  refreshToken(): Observable<{ access: string }> {
    return this.http
      .post<{ access: string }>(`${environment.apiUrl}/auth/token/refresh/`, {
        refresh: this.tokens.getRefreshToken(),
      })
      .pipe(tap((response) => this.tokens.saveAccessToken(response.access)));
  }

  logout(): void {
    this.tokens.clear();
    this.user.set(null);
  }
}