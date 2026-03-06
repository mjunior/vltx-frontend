import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { AuthSessionService } from '../auth/auth-session.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let authSessionSpy: jasmine.SpyObj<AuthSessionService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    authSessionSpy = jasmine.createSpyObj<AuthSessionService>('AuthSessionService', [
      'hasValidAccessToken',
      'hasValidRefreshToken',
      'refreshIfNeeded'
    ]);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['createUrlTree']);
    routerSpy.createUrlTree.and.callFake((commands, extras) => ({ commands, extras } as unknown as UrlTree));

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthSessionService, useValue: authSessionSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });
  });

  it('should allow when access token is valid', async () => {
    authSessionSpy.hasValidAccessToken.and.returnValue(true);

    const result = await resolveGuardResult(
      TestBed.runInInjectionContext(() => authGuard({} as never, { url: '/dashboard' } as never))
    );

    expect(result).toBeTrue();
  });

  it('should allow when refresh succeeds', async () => {
    authSessionSpy.hasValidAccessToken.and.returnValue(false);
    authSessionSpy.hasValidRefreshToken.and.returnValue(true);
    authSessionSpy.refreshIfNeeded.and.returnValue(of(true));

    const result = await resolveGuardResult(
      TestBed.runInInjectionContext(() => authGuard({} as never, { url: '/dashboard/profile' } as never))
    );

    expect(result).toBeTrue();
  });

  it('should redirect to login when unauthenticated', async () => {
    authSessionSpy.hasValidAccessToken.and.returnValue(false);
    authSessionSpy.hasValidRefreshToken.and.returnValue(false);

    const result = await resolveGuardResult(
      TestBed.runInInjectionContext(() => authGuard({} as never, { url: '/dashboard/overview' } as never))
    );

    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/dashboard/overview' }
    });
    expect(result as unknown as { commands: string[] }).toEqual(
      jasmine.objectContaining({ commands: ['/login'] })
    );
  });
});

async function resolveGuardResult(result: unknown): Promise<unknown> {
  if (isObservable(result)) {
    return firstValueFrom(result);
  }
  return result;
}
