import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from './auth.model';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const allowed: Role[] = route.data['roles'] ?? [];
  const user = auth.currentUser();

  return user && allowed.includes(user.role) ? true : router.createUrlTree(['/unauthorized']);
};