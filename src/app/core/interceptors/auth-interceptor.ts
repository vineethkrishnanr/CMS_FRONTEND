import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { TokenService } from '../auth/token.service';

const addToken = (req: HttpRequest<unknown>, token: string) =>
  req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokens = inject(TokenService);
  const auth = inject(AuthService);
  const router = inject(Router);

  // Login and refresh requests don't need a token
  if (!req.url.startsWith(environment.apiUrl) || req.url.includes('/auth/')) {
    return next(req);
  }

  const endSession = (error: unknown) => {
    auth.logout();
    router.navigate(['/login']);
    return throwError(() => error);
  };

  const token = tokens.getAccessToken();

  return next(token ? addToken(req, token) : req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        return throwError(() => error);
      }
      if (!tokens.getRefreshToken()) {
        return endSession(error);
      }
      return auth.refreshToken().pipe(
        catchError(endSession),
        switchMap((response) => next(addToken(req, response.access))),
      );
    }),
  );
};