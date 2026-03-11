import { HttpErrorResponse, HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { delay, firstValueFrom, of, throwError } from 'rxjs';
import { AdminSessionService } from '../auth/admin-session.service';
import { adminJwtInterceptor, resetAdminInterceptorStateForTests } from './admin-jwt.interceptor';

describe('adminJwtInterceptor', () => {
  let adminSessionSpy: jasmine.SpyObj<AdminSessionService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    resetAdminInterceptorStateForTests();
    adminSessionSpy = jasmine.createSpyObj<AdminSessionService>('AdminSessionService', [
      'getAccessToken',
      'hasValidRefreshToken',
      'refreshIfNeeded',
      'clearSession',
    ]);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate'], { url: '/admin/overview' });

    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: AdminSessionService, useValue: adminSessionSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });
  });

  it('adds authorization header to admin requests when token exists', async () => {
    adminSessionSpy.getAccessToken.and.returnValue('admin-access-token');
    adminSessionSpy.hasValidRefreshToken.and.returnValue(false);

    let handledRequest: HttpRequest<unknown> | undefined;
    const next: HttpHandlerFn = (request) => {
      handledRequest = request;
      return of(new HttpResponse({ status: 200 }));
    };

    await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        adminJwtInterceptor(
          new HttpRequest('GET', 'http://localhost:3000/admin/users/10/verification-status'),
          next,
        ),
      ),
    );

    expect(handledRequest?.headers.get('Authorization')).toBe('Bearer admin-access-token');
  });

  it('does not add authorization header to admin login request', async () => {
    adminSessionSpy.getAccessToken.and.returnValue('admin-access-token');

    let handledRequest: HttpRequest<unknown> | undefined;
    const next: HttpHandlerFn = (request) => {
      handledRequest = request;
      return of(new HttpResponse({ status: 200 }));
    };

    await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        adminJwtInterceptor(
          new HttpRequest('POST', 'http://localhost:3000/admin/auth/login', {}),
          next,
        ),
      ),
    );

    expect(handledRequest?.headers.has('Authorization')).toBeFalse();
  });

  it('refreshes and retries once when admin request receives 401', async () => {
    adminSessionSpy.getAccessToken.and.returnValues('expired-admin-token', 'fresh-admin-token');
    adminSessionSpy.hasValidRefreshToken.and.returnValue(true);
    adminSessionSpy.refreshIfNeeded.and.returnValue(of(true).pipe(delay(0)));

    let calls = 0;
    const next: HttpHandlerFn = (request) => {
      calls += 1;
      if (calls === 1) {
        return throwError(() => new HttpErrorResponse({ status: 401 }));
      }

      return of(new HttpResponse({ status: 200, body: request.headers.get('Authorization') }));
    };

    const response = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        adminJwtInterceptor(
          new HttpRequest('GET', 'http://localhost:3000/admin/users/22/verification-status'),
          next,
        ),
      ),
    );

    expect(calls).toBe(2);
    expect(adminSessionSpy.refreshIfNeeded).toHaveBeenCalledTimes(1);
    expect((response as HttpResponse<string>).body).toBe('Bearer fresh-admin-token');
  });

  it('clears session and navigates to admin login when admin refresh fails', async () => {
    adminSessionSpy.getAccessToken.and.returnValue('expired-admin-token');
    adminSessionSpy.hasValidRefreshToken.and.returnValue(true);
    adminSessionSpy.refreshIfNeeded.and.returnValue(of(false));

    const next: HttpHandlerFn = () =>
      throwError(() => new HttpErrorResponse({ status: 401, error: { error: 'token invalido' } }));

    await expectAsync(
      firstValueFrom(
        TestBed.runInInjectionContext(() =>
          adminJwtInterceptor(new HttpRequest('GET', 'http://localhost:3000/admin/reports'), next),
        ),
      ),
    ).toBeRejected();

    expect(adminSessionSpy.clearSession).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/admin/login'], {
      queryParams: { returnUrl: '/admin/overview' },
    });
  });
});
