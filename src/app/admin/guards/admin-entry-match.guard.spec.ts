import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { AdminSessionService } from '../auth/admin-session.service';
import { adminEntryCanMatch } from './admin-entry-match.guard';

describe('adminEntryCanMatch', () => {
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

  it('matches when admin access token is valid', async () => {
    adminSessionSpy.hasValidAccessToken.and.returnValue(true);

    const result = await resolveCanMatchResult(
      TestBed.runInInjectionContext(() => adminEntryCanMatch({} as never, [])),
    );

    expect(result).toBeTrue();
  });

  it('always matches for /admin/login', async () => {
    adminSessionSpy.hasValidAccessToken.and.returnValue(false);
    adminSessionSpy.hasValidRefreshToken.and.returnValue(false);

    const result = await resolveCanMatchResult(
      TestBed.runInInjectionContext(() =>
        adminEntryCanMatch({} as never, [new UrlSegment('login', {})]),
      ),
    );

    expect(result).toBeTrue();
    expect(routerSpy.createUrlTree).not.toHaveBeenCalled();
  });

  it('always matches for /admin/login when segments include admin prefix', async () => {
    adminSessionSpy.hasValidAccessToken.and.returnValue(false);
    adminSessionSpy.hasValidRefreshToken.and.returnValue(false);

    const result = await resolveCanMatchResult(
      TestBed.runInInjectionContext(() =>
        adminEntryCanMatch(
          {} as never,
          [new UrlSegment('admin', {}), new UrlSegment('login', {})],
        ),
      ),
    );

    expect(result).toBeTrue();
    expect(routerSpy.createUrlTree).not.toHaveBeenCalled();
  });

  it('redirects to admin login when unauthenticated', async () => {
    adminSessionSpy.hasValidAccessToken.and.returnValue(false);
    adminSessionSpy.hasValidRefreshToken.and.returnValue(false);

    const result = await resolveCanMatchResult(
      TestBed.runInInjectionContext(() =>
        adminEntryCanMatch({} as never, [new UrlSegment('users', {})]),
      ),
    );

    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/admin/login'], {
      queryParams: { returnUrl: '/admin/users' },
    });
    expect(result as unknown as { commands: string[] }).toEqual(
      jasmine.objectContaining({ commands: ['/admin/login'] }),
    );
  });

  it('matches when refresh succeeds', async () => {
    adminSessionSpy.hasValidAccessToken.and.returnValue(false);
    adminSessionSpy.hasValidRefreshToken.and.returnValue(true);
    adminSessionSpy.refreshIfNeeded.and.returnValue(of(true));

    const result = await resolveCanMatchResult(
      TestBed.runInInjectionContext(() =>
        adminEntryCanMatch({} as never, [new UrlSegment('overview', {})]),
      ),
    );

    expect(result).toBeTrue();
  });
});

async function resolveCanMatchResult(result: unknown): Promise<unknown> {
  if (isObservable(result)) {
    return firstValueFrom(result);
  }

  return result;
}
