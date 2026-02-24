import { HttpInterceptorFn } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';

const ACCESS_TOKEN_KEY = '__FLX_X_ATK__';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  let headers = req.headers;

  if (isPlatformBrowser(platformId)) {
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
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
