import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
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
import { AuthSessionService } from '../auth/auth-session.service';

let refreshInFlight$: Observable<string | null> | null = null;

export const authJwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authSession = inject(AuthSessionService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId) || isAdminRequest(req.url)) {
    return next(req);
  }

  const accessToken = authSession.getAccessToken();
  const shouldAttachToken = Boolean(accessToken && !isAuthRequest(req.url));
  const requestWithAuth = shouldAttachToken
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
    : req;

  return next(requestWithAuth).pipe(
    catchError((error: unknown) => {
      if (!shouldTryRefresh(error, req.url, authSession)) {
        return throwError(() => error);
      }

      return getRefreshResult(authSession).pipe(
        switchMap((newToken) => {
          if (!newToken) {
            authSession.clearSession();
            void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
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

function isAuthRequest(url: string): boolean {
  return /\/auth\/(login|signup|refresh)$/.test(url);
}

function isAdminRequest(url: string): boolean {
  return /\/admin\//.test(url);
}

function shouldTryRefresh(
  error: unknown,
  requestUrl: string,
  authSession: AuthSessionService,
): boolean {
  if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
    return false;
  }
  if (isAuthRequest(requestUrl)) {
    return false;
  }
  return authSession.hasValidRefreshToken();
}

function getRefreshResult(authSession: AuthSessionService): Observable<string | null> {
  if (!refreshInFlight$) {
    refreshInFlight$ = authSession.refreshIfNeeded().pipe(
      map((ok) => (ok ? authSession.getAccessToken() : null)),
      catchError(() => of(null)),
      finalize(() => {
        refreshInFlight$ = null;
      }),
      shareReplay(1),
    );
  }
  return refreshInFlight$;
}

export function resetAuthInterceptorStateForTests(): void {
  refreshInFlight$ = null;
}
