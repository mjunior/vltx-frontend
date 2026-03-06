import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthSessionService } from '../auth/auth-session.service';

export const loginRedirectGuard: CanActivateFn = () => {
  const authSession = inject(AuthSessionService);
  const router = inject(Router);

  if (authSession.hasValidAccessToken()) {
    return of(router.createUrlTree(['/dashboard/profile']));
  }

  if (!authSession.hasValidRefreshToken()) {
    return of(true);
  }

  return authSession.refreshIfNeeded().pipe(map((isLogged) => (isLogged ? redirectToProfile(router) : true)));
};

function redirectToProfile(router: Router): UrlTree {
  return router.createUrlTree(['/dashboard/profile']);
}
