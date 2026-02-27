import { HttpInterceptorFn } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';

const ACCESS_TOKEN_KEY = '__FLX_X_ATK__';

/**
 * Reads the access token from cookies (shared across subdomains)
 * and attaches it to outgoing API requests.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  let headers = req.headers;

  if (isPlatformBrowser(platformId)) {
    const match = document.cookie.match(new RegExp(`(?:^|; )${ACCESS_TOKEN_KEY}=([^;]*)`));
    const token = match ? decodeURIComponent(match[1]) : null;

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const modifiedReq = req.clone({
    headers,
    withCredentials: true,
  });

  return next(modifiedReq);
};
