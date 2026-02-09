import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Always enable credentials to send httpOnly cookies to backend
  // The browser automatically includes session_token and refresh_token cookies
  // No manual token handling needed - httpOnly cookies handle authentication
  const modifiedReq = req.clone({
    withCredentials: true,
  });

  return next(modifiedReq);
};
