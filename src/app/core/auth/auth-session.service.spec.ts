import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AuthApiService } from './auth-api.service';
import { AuthPayload } from './auth.models';
import { AuthSessionService } from './auth-session.service';

describe('AuthSessionService', () => {
  const payload: AuthPayload = {
    id: 1,
    email: 'user@example.com',
    profile_id: 10,
    access_token: 'access-123',
    refresh_token: 'refresh-123',
    token_type: 'Bearer',
    access_expires_in: 900,
    refresh_expires_in: 604800
  };

  let service: AuthSessionService;
  let authApiSpy: jasmine.SpyObj<AuthApiService>;

  beforeEach(() => {
    localStorage.clear();
    authApiSpy = jasmine.createSpyObj<AuthApiService>('AuthApiService', ['refresh']);

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthApiService, useValue: authApiSpy },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    service = TestBed.inject(AuthSessionService);
  });

  it('should store and restore session', () => {
    service.setSessionFromAuthPayload(payload);
    const restored = TestBed.inject(AuthSessionService);

    expect(service.getAccessToken()).toBe('access-123');
    expect(restored.getRefreshToken()).toBe('refresh-123');
    expect(service.currentUser?.email).toBe('user@example.com');
  });

  it('should refresh session and update tokens', (done) => {
    authApiSpy.refresh.and.returnValue(
      of({
        data: {
          ...payload,
          access_token: 'access-new',
          refresh_token: 'refresh-new'
        }
      })
    );
    service.setSessionFromAuthPayload({ ...payload, access_expires_in: -1 });

    service.refreshIfNeeded().subscribe((result) => {
      expect(result).toBeTrue();
      expect(service.getAccessToken()).toBe('access-new');
      expect(service.getRefreshToken()).toBe('refresh-new');
      done();
    });
  });

  it('should clear session when refresh fails', (done) => {
    authApiSpy.refresh.and.returnValue(throwError(() => new Error('token invalido')));
    service.setSessionFromAuthPayload({ ...payload, access_expires_in: -1 });

    service.refreshIfNeeded().subscribe((result) => {
      expect(result).toBeFalse();
      expect(service.getAccessToken()).toBeNull();
      expect(service.getRefreshToken()).toBeNull();
      done();
    });
  });

  it('should update current user profile photo and persist session', () => {
    service.setSessionFromAuthPayload(payload);

    service.updateCurrentUserProfilePhoto('https://cdn.example.com/photo.webp');

    expect(service.currentUser?.photoUrl).toBe('https://cdn.example.com/photo.webp');

    const stored = localStorage.getItem('auth_session');
    expect(stored).toContain('https://cdn.example.com/photo.webp');
  });
});
