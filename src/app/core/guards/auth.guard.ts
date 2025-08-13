import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  // Solo en navegador existe window/localStorage
  const isBrowser =
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  const token = isBrowser ? window.localStorage.getItem('access_token') : null;
  if (token) return true;

  // En SSR usamos state.url; en browser usamos la URL actual para redirect
  const redirectUrl = isBrowser
    ? window.location.pathname + window.location.search
    : state.url;

  // Importante: devolver UrlTree (no usar router.navigate en guard)
  return router.parseUrl(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
};
