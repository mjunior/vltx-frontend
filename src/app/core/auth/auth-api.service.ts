import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';
import {
  AuthResponse,
  LoginRequest,
  PasswordResetConfirmRequest,
  PasswordResetRequest,
  RefreshRequest,
  SignupRequest
} from './auth.models';

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  signup(payload: SignupRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.apiConfig.buildUrl('/auth/signup'), payload);
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.apiConfig.buildUrl('/auth/login'), payload);
  }

  refresh(payload: RefreshRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.apiConfig.buildUrl('/auth/refresh'), payload);
  }

  requestPasswordReset(payload: PasswordResetRequest): Observable<void> {
    return this.http.post<void>(this.apiConfig.buildUrl('/auth/password-reset'), payload);
  }

  confirmPasswordReset(payload: PasswordResetConfirmRequest): Observable<void> {
    return this.http.post<void>(this.apiConfig.buildUrl('/auth/password-reset/confirm'), payload);
  }

  logout(): Observable<void> {
    return this.http.post<void>(this.apiConfig.buildUrl('/auth/logout'), {});
  }
}
