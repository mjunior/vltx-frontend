import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AdminAuthApiService } from './admin-auth-api.service';
import { AdminAuthPayload } from './admin-auth.models';
import { AdminSessionService } from './admin-session.service';

describe('AdminSessionService', () => {
  const payload: AdminAuthPayload = {
    id: 1,
    email: 'admin@example.com',
    access_token: 'admin-access-123',
    refresh_token: 'admin-refresh-123',
    token_type: 'Bearer',
    access_expires_in: 900,
    refresh_expires_in: 604800,
  };

  let service: AdminSessionService;
  let adminAuthApiSpy: jasmine.SpyObj<AdminAuthApiService>;

  beforeEach(() => {
    localStorage.clear();
    adminAuthApiSpy = jasmine.createSpyObj<AdminAuthApiService>('AdminAuthApiService', [
      'refresh',
      'logout',
    ]);

    TestBed.configureTestingModule({
      providers: [
        { provide: AdminAuthApiService, useValue: adminAuthApiSpy },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(AdminSessionService);
  });

  it('stores and restores admin session from dedicated storage', () => {
    service.setSessionFromAuthPayload(payload);
    const restored = TestBed.inject(AdminSessionService);

    expect(service.getAccessToken()).toBe('admin-access-123');
    expect(restored.getRefreshToken()).toBe('admin-refresh-123');
    expect(service.currentAdmin?.email).toBe('admin@example.com');
    expect(localStorage.getItem('auth_session')).toBeNull();
  });

  it('refreshes admin session and rotates both tokens', (done) => {
    adminAuthApiSpy.refresh.and.returnValue(
      of({
        data: {
          ...payload,
          access_token: 'admin-access-new',
          refresh_token: 'admin-refresh-new',
        },
      }),
    );
    service.setSessionFromAuthPayload({ ...payload, access_expires_in: -1 });

    service.refreshIfNeeded().subscribe((result) => {
      expect(result).toBeTrue();
      expect(service.getAccessToken()).toBe('admin-access-new');
      expect(service.getRefreshToken()).toBe('admin-refresh-new');
      done();
    });
  });

  it('clears admin session when refresh fails', (done) => {
    adminAuthApiSpy.refresh.and.returnValue(throwError(() => new Error('token invalido')));
    service.setSessionFromAuthPayload({ ...payload, access_expires_in: -1 });

    service.refreshIfNeeded().subscribe((result) => {
      expect(result).toBeFalse();
      expect(service.getAccessToken()).toBeNull();
      expect(service.getRefreshToken()).toBeNull();
      done();
    });
  });
});
