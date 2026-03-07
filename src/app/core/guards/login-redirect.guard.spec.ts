import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { AuthSessionService } from '../auth/auth-session.service';
import { loginRedirectGuard } from './login-redirect.guard';

describe('loginRedirectGuard', () => {
  let authSessionSpy: jasmine.SpyObj<AuthSessionService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    authSessionSpy = jasmine.createSpyObj<AuthSessionService>('AuthSessionService', [
      'hasValidAccessToken',
      'hasValidRefreshToken',
      'refreshIfNeeded'
    ]);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['createUrlTree']);
    routerSpy.createUrlTree.and.callFake((commands) => ({ commands } as unknown as UrlTree));

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthSessionService, useValue: authSessionSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });
  });

  it('should redirect to dashboard home when already authenticated', async () => {
    authSessionSpy.hasValidAccessToken.and.returnValue(true);

    const result = await resolveGuardResult(TestBed.runInInjectionContext(() => loginRedirectGuard({} as never, {} as never)));

    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/dashboard/home']);
    expect(result as unknown as { commands: string[] }).toEqual(jasmine.objectContaining({ commands: ['/dashboard/home'] }));
  });

  it('should allow login route when user is not authenticated', async () => {
    authSessionSpy.hasValidAccessToken.and.returnValue(false);
    authSessionSpy.hasValidRefreshToken.and.returnValue(false);

    const result = await resolveGuardResult(TestBed.runInInjectionContext(() => loginRedirectGuard({} as never, {} as never)));

    expect(result).toBeTrue();
  });
});

async function resolveGuardResult(result: unknown): Promise<unknown> {
  if (isObservable(result)) {
    return firstValueFrom(result);
  }
  return result;
}
