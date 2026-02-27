import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '@core/services/auth.service';

/**
 * Prevents unauthenticated users from accessing protected routes.
 * Redirects to login if no valid session exists.
 *
 * Also handles cross-origin session transfer: when the user logs in on the
 * main domain and is redirected to an org subdomain, session tokens are passed
 * via URL query params (because sessionStorage is origin-scoped).
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Restore session from URL params (cross-origin redirect from login)
  if (isPlatformBrowser(platformId)) {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (token) {
      // Rebuild the session from URL params
      authService.saveSession({
        accessToken: token,
        refreshToken: params.get('refreshToken') || '',
        sessionId: params.get('sessionId') || '',
        organization: params.get('org') ? JSON.parse(params.get('org')!) : null,
        user: params.get('user') ? JSON.parse(params.get('user')!) : null,
      });

      // Clean the URL by removing the session params
      const url = new URL(window.location.href);
      url.searchParams.delete('token');
      url.searchParams.delete('refreshToken');
      url.searchParams.delete('sessionId');
      url.searchParams.delete('org');
      url.searchParams.delete('user');
      window.history.replaceState({}, '', url.pathname);

      return true;
    }
  }

  if (authService.getAccessToken()) {
    return true;
  }

  return router.createUrlTree(['/auth/login']);
};
