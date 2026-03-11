import { inject } from '@angular/core';
import { CanMatchFn, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AdminSessionService } from '../auth/admin-session.service';

function handleAdminMatch(url: string): Observable<boolean | UrlTree> {
  const adminSession = inject(AdminSessionService);
  const router = inject(Router);

  if (adminSession.hasValidAccessToken()) {
    return of(true);
  }

  if (!adminSession.hasValidRefreshToken()) {
    return of(router.createUrlTree(['/admin/login'], { queryParams: { returnUrl: url } }));
  }

  return adminSession
    .refreshIfNeeded()
    .pipe(
      map((allowed) =>
        allowed
          ? true
          : router.createUrlTree(['/admin/login'], { queryParams: { returnUrl: url } }),
      ),
    );
}

export const adminEntryCanMatch: CanMatchFn = (_route, segments) => {
  const fullRequestedPath = segments.map((segment) => segment.path).join('/');
  const requestedPath = fullRequestedPath.startsWith('admin/')
    ? fullRequestedPath.slice('admin/'.length)
    : fullRequestedPath === 'admin'
      ? ''
      : fullRequestedPath;

  if (requestedPath === 'login') {
    return true;
  }

  const url = requestedPath ? `/admin/${requestedPath}` : '/admin';
  return handleAdminMatch(url);
};
