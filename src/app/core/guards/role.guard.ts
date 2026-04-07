import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { RbacService } from '@core/services/rbac.service';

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
    const rbacService = inject(RbacService);
    const router = inject(Router);

    if (rbacService.hasAnyBackendRole(...allowedRoles)) {
      return true;
    }

    return router.createUrlTree(['/dashboard']);
  };
}
