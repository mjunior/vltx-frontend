import { HttpErrorResponse, HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { delay, firstValueFrom, of, throwError } from 'rxjs';
import { AuthSessionService } from '../auth/auth-session.service';
import { authJwtInterceptor, resetAuthInterceptorStateForTests } from './auth-jwt.interceptor';

describe('authJwtInterceptor', () => {
  let authSessionSpy: jasmine.SpyObj<AuthSessionService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    resetAuthInterceptorStateForTests();
    authSessionSpy = jasmine.createSpyObj<AuthSessionService>('AuthSessionService', [
      'getAccessToken',
      'hasValidRefreshToken',
      'refreshIfNeeded',
      'clearSession'
    ]);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate'], { url: '/dashboard' });

    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: AuthSessionService, useValue: authSessionSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });
  });

  it('should add authorization header when access token exists', async () => {
    authSessionSpy.getAccessToken.and.returnValue('access-token');
    authSessionSpy.hasValidRefreshToken.and.returnValue(false);

    let handledRequest: HttpRequest<unknown> | undefined;
    const next: HttpHandlerFn = (request) => {
      handledRequest = request;
      return of(new HttpResponse({ status: 200 }));
    };

    await firstValueFrom(
      TestBed.runInInjectionContext(() => authJwtInterceptor(new HttpRequest('GET', '/api/orders'), next))
    );

    expect(handledRequest?.headers.get('Authorization')).toBe('Bearer access-token');
  });

  it('should refresh and retry once when receives 401', async () => {
    authSessionSpy.getAccessToken.and.returnValues('expired-token', 'new-token');
    authSessionSpy.hasValidRefreshToken.and.returnValue(true);
    authSessionSpy.refreshIfNeeded.and.returnValue(of(true).pipe(delay(0)));

    let calls = 0;
    const next: HttpHandlerFn = (request) => {
      calls += 1;
      if (calls === 1) {
        return throwError(() => new HttpErrorResponse({ status: 401 }));
      }
      return of(new HttpResponse({ status: 200, body: request.headers.get('Authorization') }));
    };

    const response = await firstValueFrom(
      TestBed.runInInjectionContext(() => authJwtInterceptor(new HttpRequest('GET', '/api/orders'), next))
    );

    expect(calls).toBe(2);
    expect(authSessionSpy.refreshIfNeeded).toHaveBeenCalledTimes(1);
    expect((response as HttpResponse<string>).body).toBe('Bearer new-token');
  });

  it('should clear session and navigate to login when refresh fails', async () => {
    authSessionSpy.getAccessToken.and.returnValue('expired-token');
    authSessionSpy.hasValidRefreshToken.and.returnValue(true);
    authSessionSpy.refreshIfNeeded.and.returnValue(of(false));

    const next: HttpHandlerFn = () => throwError(() => new HttpErrorResponse({ status: 401 }));

    await expectAsync(
      firstValueFrom(TestBed.runInInjectionContext(() => authJwtInterceptor(new HttpRequest('GET', '/api/orders'), next)))
    ).toBeRejected();

    expect(authSessionSpy.clearSession).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/dashboard' } });
  });

  it('should deduplicate concurrent refresh calls', async () => {
    authSessionSpy.getAccessToken.and.returnValues('expired-token', 'new-token', 'new-token');
    authSessionSpy.hasValidRefreshToken.and.returnValue(true);
    authSessionSpy.refreshIfNeeded.and.returnValue(of(true));

    const next: HttpHandlerFn = (request) => {
      if (request.headers.get('Authorization') === 'Bearer new-token') {
        return of(new HttpResponse({ status: 200 }));
      }
      return throwError(() => new HttpErrorResponse({ status: 401 }));
    };

    const req1$ = TestBed.runInInjectionContext(() => authJwtInterceptor(new HttpRequest('GET', '/api/a'), next));
    const req2$ = TestBed.runInInjectionContext(() => authJwtInterceptor(new HttpRequest('GET', '/api/b'), next));

    await Promise.all([firstValueFrom(req1$), firstValueFrom(req2$)]);

    expect(authSessionSpy.refreshIfNeeded).toHaveBeenCalledTimes(1);
  });

  it('should preserve multipart form data body when adding authorization header', async () => {
    authSessionSpy.getAccessToken.and.returnValue('access-token');
    authSessionSpy.hasValidRefreshToken.and.returnValue(false);

    const file = new File(['abcdef'], 'avatar.png', { type: 'image/png' });
    const formData = new FormData();
    formData.append('photo', file, file.name);

    let handledRequest: HttpRequest<unknown> | undefined;
    const next: HttpHandlerFn = (request) => {
      handledRequest = request;
      return of(new HttpResponse({ status: 200 }));
    };

    await firstValueFrom(
      TestBed.runInInjectionContext(() => authJwtInterceptor(new HttpRequest('POST', '/profile/photo', formData), next))
    );

    expect(handledRequest).toBeDefined();
    expect(handledRequest?.headers.get('Authorization')).toBe('Bearer access-token');
    expect(handledRequest?.body instanceof FormData).toBeTrue();

    const sentBody = handledRequest?.body as FormData;
    const sentFile = sentBody.get('photo') as File;
    expect(sentFile).toBeTruthy();
    expect(sentFile.name).toBe('avatar.png');
    expect(sentFile.type).toBe('image/png');
    expect(sentFile.size).toBe(file.size);
  });

  it('should preserve multipart body on retry after refresh', async () => {
    authSessionSpy.getAccessToken.and.returnValues('expired-token', 'new-token');
    authSessionSpy.hasValidRefreshToken.and.returnValue(true);
    authSessionSpy.refreshIfNeeded.and.returnValue(of(true));

    const file = new File(['abcdef'], 'avatar.webp', { type: 'image/webp' });
    const formData = new FormData();
    formData.append('photo', file, file.name);

    const handledRequests: HttpRequest<unknown>[] = [];
    let calls = 0;
    const next: HttpHandlerFn = (request) => {
      handledRequests.push(request);
      calls += 1;

      if (calls === 1) {
        return throwError(() => new HttpErrorResponse({ status: 401 }));
      }
      return of(new HttpResponse({ status: 200 }));
    };

    await firstValueFrom(
      TestBed.runInInjectionContext(() => authJwtInterceptor(new HttpRequest('POST', '/profile/photo', formData), next))
    );

    expect(handledRequests.length).toBe(2);
    const retriedRequest = handledRequests[1] as HttpRequest<unknown>;
    expect(retriedRequest.headers.get('Authorization')).toBe('Bearer new-token');
    expect(retriedRequest.body instanceof FormData).toBeTrue();

    const sentBody = retriedRequest.body as FormData;
    const sentFile = sentBody.get('photo') as File;
    expect(sentFile).toBeTruthy();
    expect(sentFile.name).toBe('avatar.webp');
    expect(sentFile.type).toBe('image/webp');
    expect(sentFile.size).toBe(file.size);
  });
});
