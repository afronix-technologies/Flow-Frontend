import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '@core/services/auth.service';

/**
 * Prevents unauthenticated users from accessing protected routes.
 * Redirects to login if no valid session exists.
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = authService.getAccessToken();

  if (token) {
    return true;
  }

  return router.createUrlTree(['/auth/login']);
};
