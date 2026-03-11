import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import {
  catchError,
  finalize,
  map,
  Observable,
  of,
  shareReplay,
  switchMap,
  throwError,
} from 'rxjs';
import { AdminSessionService } from '../auth/admin-session.service';

let adminRefreshInFlight$: Observable<string | null> | null = null;

export const adminJwtInterceptor: HttpInterceptorFn = (req, next) => {
  const adminSession = inject(AdminSessionService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId) || !isAdminRequest(req.url)) {
    return next(req);
  }

  const accessToken = adminSession.getAccessToken();
  const shouldAttachToken = Boolean(accessToken && !isAdminAuthRequest(req.url));
  const requestWithAuth = shouldAttachToken
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
    : req;

  return next(requestWithAuth).pipe(
    catchError((error: unknown) => {
      if (!shouldTryAdminRefresh(error, req.url, adminSession)) {
        return throwError(() => error);
      }

      return getAdminRefreshResult(adminSession).pipe(
        switchMap((newToken) => {
          if (!newToken) {
            adminSession.clearSession();
            void router.navigate(['/admin/login'], { queryParams: { returnUrl: router.url } });
            return throwError(() => error);
          }

          return next(
            req.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`,
              },
            }),
          );
        }),
      );
    }),
  );
};

function isAdminRequest(url: string): boolean {
  return /\/admin\//.test(url);
}

function isAdminAuthRequest(url: string): boolean {
  return /\/admin\/auth\/(login|refresh)$/.test(url);
}

function shouldTryAdminRefresh(
  error: unknown,
  requestUrl: string,
  adminSession: AdminSessionService,
): boolean {
  if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
    return false;
  }
  if (isAdminAuthRequest(requestUrl)) {
    return false;
  }
  return adminSession.hasValidRefreshToken();
}

function getAdminRefreshResult(adminSession: AdminSessionService): Observable<string | null> {
  if (!adminRefreshInFlight$) {
    adminRefreshInFlight$ = adminSession.refreshIfNeeded().pipe(
      map((ok) => (ok ? adminSession.getAccessToken() : null)),
      catchError(() => of(null)),
      finalize(() => {
        adminRefreshInFlight$ = null;
      }),
      shareReplay(1),
    );
  }

  return adminRefreshInFlight$;
}

export function resetAdminInterceptorStateForTests(): void {
  adminRefreshInFlight$ = null;
}
