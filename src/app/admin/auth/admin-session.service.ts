import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, mapTo, tap } from 'rxjs/operators';
import { AdminAuthPayload, AdminSession } from './admin-auth.models';
import { AdminAuthApiService } from './admin-auth-api.service';

const ADMIN_SESSION_STORAGE_KEY = 'admin_auth_session';

@Injectable({
  providedIn: 'root',
})
export class AdminSessionService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly adminAuthApi = inject(AdminAuthApiService);
  private readonly sessionState = signal<AdminSession | null>(this.loadSessionFromStorage());

  readonly session = this.sessionState.asReadonly();

  get isAuthenticated(): boolean {
    return this.hasValidAccessToken() || this.hasValidRefreshToken();
  }

  get currentAdmin(): AdminSession['admin'] | null {
    return this.sessionState()?.admin ?? null;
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

  setSessionFromAuthPayload(payload: AdminAuthPayload): void {
    const now = Date.now();
    const session: AdminSession = {
      admin: {
        id: payload.id,
        email: payload.email,
      },
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token,
      tokenType: payload.token_type,
      accessExpiresAt: now + payload.access_expires_in * 1000,
      refreshExpiresAt: now + payload.refresh_expires_in * 1000,
    };

    this.setSession(session);
  }

  setSession(session: AdminSession): void {
    this.sessionState.set(session);
    this.persistSession(session);
  }

  clearSession(): void {
    this.sessionState.set(null);
    if (this.isBrowser()) {
      localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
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

    return this.adminAuthApi.refresh({ refresh_token: refreshToken }).pipe(
      tap((response) => this.setSessionFromAuthPayload(response.data)),
      map(() => true),
      catchError(() => {
        this.clearSession();
        return of(false);
      }),
    );
  }

  logout(): Observable<void> {
    return this.adminAuthApi.logout().pipe(
      mapTo(void 0),
      catchError(() => of(void 0)),
      tap(() => this.clearSession()),
    );
  }

  private loadSessionFromStorage(): AdminSession | null {
    if (!this.isBrowser()) {
      return null;
    }

    const raw = localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as AdminSession;
      if (parsed.refreshExpiresAt <= Date.now()) {
        localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      return null;
    }
  }

  private persistSession(session: AdminSession): void {
    if (!this.isBrowser()) {
      return;
    }

    localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }
}
