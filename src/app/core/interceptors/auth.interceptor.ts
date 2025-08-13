import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // En SSR no existe window/localStorage
  const isBrowser =
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  let token: string | null = null;
  if (isBrowser) {
    try {
      token = window.localStorage.getItem('access_token');
    } catch {
      token = null;
    }
  }

  const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(authReq);
};
