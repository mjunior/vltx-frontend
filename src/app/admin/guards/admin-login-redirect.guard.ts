import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AdminSessionService } from '../auth/admin-session.service';

export const adminLoginRedirectGuard: CanActivateFn = () => {
  const adminSession = inject(AdminSessionService);
  const router = inject(Router);

  if (adminSession.hasValidAccessToken()) {
    return of(createAdminHomeRedirect(router));
  }

  if (!adminSession.hasValidRefreshToken()) {
    return of(true);
  }

  return adminSession
    .refreshIfNeeded()
    .pipe(map((isLogged) => (isLogged ? createAdminHomeRedirect(router) : true)));
};

function createAdminHomeRedirect(router: Router): UrlTree {
  return router.createUrlTree(['/admin/overview']);
}
