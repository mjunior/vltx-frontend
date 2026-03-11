export interface AdminAuthPayload {
  id: number;
  email: string;
  access_token: string;
  refresh_token: string;
  token_type: string;
  access_expires_in: number;
  refresh_expires_in: number;
}

export interface AdminAuthResponse {
  data: AdminAuthPayload;
}

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminRefreshRequest {
  refresh_token: string;
}

export interface AdminSession {
  admin: {
    id: number;
    email: string;
  };
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  accessExpiresAt: number;
  refreshExpiresAt: number;
}

export interface AdminVerificationStatus {
  id: number;
  email: string;
  verification_status: 'unverified' | 'verified';
}

export interface AdminVerificationStatusResponse {
  data: AdminVerificationStatus;
}
