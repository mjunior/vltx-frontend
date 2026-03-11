import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AdminSessionService } from '../auth/admin-session.service';

function handleAdminAuth(stateUrl: string): Observable<boolean | UrlTree> {
  const adminSession = inject(AdminSessionService);
  const router = inject(Router);

  if (adminSession.hasValidAccessToken()) {
    return of(true);
  }

  if (!adminSession.hasValidRefreshToken()) {
    return of(router.createUrlTree(['/admin/login'], { queryParams: { returnUrl: stateUrl } }));
  }

  return adminSession
    .refreshIfNeeded()
    .pipe(
      map((allowed) =>
        allowed
          ? true
          : router.createUrlTree(['/admin/login'], { queryParams: { returnUrl: stateUrl } }),
      ),
    );
}

export const adminAuthGuard: CanActivateFn = (_route, state) => handleAdminAuth(state.url);

export const adminAuthChildGuard: CanActivateChildFn = (_childRoute, state) =>
  handleAdminAuth(state.url);
