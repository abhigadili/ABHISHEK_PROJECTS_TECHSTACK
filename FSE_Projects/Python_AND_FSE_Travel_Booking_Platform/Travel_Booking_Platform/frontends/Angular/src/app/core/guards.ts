import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const authGuard: CanActivateFn = (_r, state) => {
  const auth = inject(Auth);
  return auth.loggedIn() ? true : inject(Router).createUrlTree(['/login'], { queryParams: { next: state.url } });
};
export const guestGuard: CanActivateFn = () => { const a = inject(Auth); return a.loggedIn() ? inject(Router).createUrlTree(['/dashboard']) : true; };
/** Route data: { perms: ['x','y'] } means any one of them. */
export const permGuard: CanActivateFn = (route) => {
  const auth = inject(Auth);
  const perms: string[] = route.data['perms'] ?? [];
  return !perms.length || auth.can(...perms) ? true : inject(Router).createUrlTree(['/forbidden']);
};
