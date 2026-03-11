import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, mapTo, tap } from 'rxjs/operators';
import { AuthApiService } from './auth-api.service';
import { AuthPayload, AuthSession } from './auth.models';

const SESSION_STORAGE_KEY = 'auth_session';

@Injectable({
  providedIn: 'root'
})
export class AuthSessionService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly authApi = inject(AuthApiService);
  private readonly sessionState = signal<AuthSession | null>(this.loadSessionFromStorage());

  readonly session = this.sessionState.asReadonly();

  get isAuthenticated(): boolean {
    return this.hasValidAccessToken() || this.hasValidRefreshToken();
  }

  get currentUser(): AuthSession['user'] | null {
    return this.sessionState()?.user ?? null;
  }

  getAccessToken(): string | null {
    return this.sessionState()?.accessToken ?? null;
  }

  getRefreshToken(): string | null {
    return this.sessionState()?.refreshToken ?? null;
  }

  hasValidAccessToken(): boolean {
    const session = this.sessionState();
    return Boolean(session && session.accessExpiresAt > Date.now());
  }

  hasValidRefreshToken(): boolean {
    const session = this.sessionState();
    return Boolean(session && session.refreshExpiresAt > Date.now());
  }

  setSessionFromAuthPayload(payload: AuthPayload): void {
    const now = Date.now();
    const session: AuthSession = {
      user: {
        id: payload.id,
        email: payload.email,
        profileId: payload.profile_id
      },
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token,
      tokenType: payload.token_type,
      accessExpiresAt: now + payload.access_expires_in * 1000,
      refreshExpiresAt: now + payload.refresh_expires_in * 1000
    };

    this.setSession(session);
  }

  setSession(session: AuthSession): void {
    this.sessionState.set(session);
    this.persistSession(session);
  }

  updateCurrentUserProfilePhoto(photoUrl: string | null): void {
    const session = this.sessionState();
    if (!session) {
      return;
    }

    this.setSession({
      ...session,
      user: {
        ...session.user,
        photoUrl
      }
    });
  }

  clearSession(): void {
    this.sessionState.set(null);
    if (this.isBrowser()) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }

  refreshIfNeeded(): Observable<boolean> {
    if (this.hasValidAccessToken()) {
      return of(true);
    }

    if (!this.hasValidRefreshToken()) {
      return of(false);
    }

    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return of(false);
    }

    return this.authApi.refresh({ refresh_token: refreshToken }).pipe(
      tap((response) => this.setSessionFromAuthPayload(response.data)),
      map(() => true),
      catchError(() => {
        this.clearSession();
        return of(false);
      })
    );
  }

  logout(): Observable<void> {
    return this.authApi.logout().pipe(
      mapTo(void 0),
      catchError(() => of(void 0)),
      tap(() => this.clearSession())
    );
  }

  private loadSessionFromStorage(): AuthSession | null {
    if (!this.isBrowser()) {
      return null;
    }

    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as AuthSession;
      if (parsed.refreshExpiresAt <= Date.now()) {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  }

  private persistSession(session: AuthSession): void {
    if (!this.isBrowser()) {
      return;
    }
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }
}
