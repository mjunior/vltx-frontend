import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthSessionService } from '../auth/auth-session.service';

function handleAuth(stateUrl: string): Observable<boolean | UrlTree> {
  const authSession = inject(AuthSessionService);
  const router = inject(Router);

  if (authSession.hasValidAccessToken()) {
    return of(true);
  }

  if (!authSession.hasValidRefreshToken()) {
    return of(router.createUrlTree(['/login'], { queryParams: { returnUrl: stateUrl } }));
  }

  return authSession
    .refreshIfNeeded()
    .pipe(map((allowed) => (allowed ? true : router.createUrlTree(['/login'], { queryParams: { returnUrl: stateUrl } }))));
}

export const authGuard: CanActivateFn = (_route, state) => handleAuth(state.url);

export const authChildGuard: CanActivateChildFn = (_childRoute, state) => handleAuth(state.url);
