import { TestBed } from '@angular/core/testing';
import { Signal, signal } from '@angular/core';
import { AuthSessionService } from '../auth/auth-session.service';
import { AuthSession } from '../auth/auth.models';
import { UserStateService } from './user-state.service';

describe('UserStateService', () => {
  let authSessionStub: Pick<AuthSessionService, 'session' | 'isAuthenticated'>;

  beforeEach(() => {
    const sessionValue: AuthSession = {
      user: { id: 1, email: 'user@example.com', profileId: 10 },
      accessToken: 'token',
      refreshToken: 'refresh',
      tokenType: 'Bearer',
      accessExpiresAt: Date.now() + 60000,
      refreshExpiresAt: Date.now() + 120000
    };

    authSessionStub = {
      session: signal(sessionValue) as Signal<AuthSession | null>,
      isAuthenticated: true
    };

    TestBed.configureTestingModule({
      providers: [{ provide: AuthSessionService, useValue: authSessionStub }]
    });
  });

  it('should expose authenticated user as global state', () => {
    const service = TestBed.inject(UserStateService);

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.user()?.email).toBe('user@example.com');
  });
});
