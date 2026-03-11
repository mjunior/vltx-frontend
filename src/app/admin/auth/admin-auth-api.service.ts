import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../core/config/api-config.service';
import {
  AdminAuthResponse,
  AdminLoginRequest,
  AdminRefreshRequest,
  AdminVerificationStatusResponse,
} from './admin-auth.models';

@Injectable({
  providedIn: 'root',
})
export class AdminAuthApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  login(payload: AdminLoginRequest): Observable<AdminAuthResponse> {
    return this.http.post<AdminAuthResponse>(this.apiConfig.buildUrl('/admin/auth/login'), payload);
  }

  refresh(payload: AdminRefreshRequest): Observable<AdminAuthResponse> {
    return this.http.post<AdminAuthResponse>(
      this.apiConfig.buildUrl('/admin/auth/refresh'),
      payload,
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(this.apiConfig.buildUrl('/admin/auth/logout'), {});
  }

  getVerificationStatus(userId: number): Observable<AdminVerificationStatusResponse> {
    return this.http.get<AdminVerificationStatusResponse>(
      this.apiConfig.buildUrl(`/admin/users/${userId}/verification-status`),
    );
  }
}
