import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { AdminSessionService } from '../auth/admin-session.service';
import { adminAuthGuard } from './admin-auth.guard';

describe('adminAuthGuard', () => {
  let adminSessionSpy: jasmine.SpyObj<AdminSessionService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    adminSessionSpy = jasmine.createSpyObj<AdminSessionService>('AdminSessionService', [
      'hasValidAccessToken',
      'hasValidRefreshToken',
      'refreshIfNeeded',
    ]);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['createUrlTree']);
    routerSpy.createUrlTree.and.callFake(
      (commands, extras) => ({ commands, extras }) as unknown as UrlTree,
    );

    TestBed.configureTestingModule({
      providers: [
        { provide: AdminSessionService, useValue: adminSessionSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });
  });

  it('allows access when admin access token is valid', async () => {
    adminSessionSpy.hasValidAccessToken.and.returnValue(true);

    const result = await resolveGuardResult(
      TestBed.runInInjectionContext(() =>
        adminAuthGuard({} as never, { url: '/admin/overview' } as never),
      ),
    );

    expect(result).toBeTrue();
  });

  it('allows access when admin refresh succeeds', async () => {
    adminSessionSpy.hasValidAccessToken.and.returnValue(false);
    adminSessionSpy.hasValidRefreshToken.and.returnValue(true);
    adminSessionSpy.refreshIfNeeded.and.returnValue(of(true));

    const result = await resolveGuardResult(
      TestBed.runInInjectionContext(() =>
        adminAuthGuard({} as never, { url: '/admin/users' } as never),
      ),
    );

    expect(result).toBeTrue();
  });

  it('redirects to admin login when unauthenticated', async () => {
    adminSessionSpy.hasValidAccessToken.and.returnValue(false);
    adminSessionSpy.hasValidRefreshToken.and.returnValue(false);

    const result = await resolveGuardResult(
      TestBed.runInInjectionContext(() =>
        adminAuthGuard({} as never, { url: '/admin/reports' } as never),
      ),
    );

    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/admin/login'], {
      queryParams: { returnUrl: '/admin/reports' },
    });
    expect(result as unknown as { commands: string[] }).toEqual(
      jasmine.objectContaining({ commands: ['/admin/login'] }),
    );
  });
});

async function resolveGuardResult(result: unknown): Promise<unknown> {
  if (isObservable(result)) {
    return firstValueFrom(result);
  }

  return result;
}
