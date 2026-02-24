import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '@core/services/auth.service';

/**
 * Factory that creates a guard restricting access to specific roles.
 * Redirects to the dashboard home if the user's role is not allowed.
 *
 * @param allowedRoles - Roles permitted to access the route (case-insensitive)
 *
 * @example
 * ```typescript
 * {
 *   path: 'settings/features',
 *   canActivate: [roleGuard('ADMIN', 'OWNER')],
 *   loadComponent: () => import('./features-page').then(m => m.FeaturesPage),
 * }
 * ```
 */
export function roleGuard(...allowedRoles: string[]): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const user = authService.getCurrentUser();
    const userRole = user?.role?.toUpperCase() ?? '';

    const normalised = allowedRoles.map((r) => r.toUpperCase());

    if (normalised.includes(userRole)) {
      return true;
    }

    return router.createUrlTree(['/dashboard']);
  };
}
