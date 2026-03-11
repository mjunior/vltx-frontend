export interface AuthPayload {
  id: number;
  email: string;
  profile_id: number;
  access_token: string;
  refresh_token: string;
  token_type: string;
  access_expires_in: number;
  refresh_expires_in: number;
}

export interface AuthResponse {
  data: AuthPayload;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  user: {
    email: string;
    password: string;
    password_confirmation: string;
  };
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirmRequest {
  token: string;
  password: string;
  password_confirmation: string;
}

export interface AuthSession {
  user: {
    id: number;
    email: string;
    profileId: number;
    photoUrl?: string | null;
  };
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  accessExpiresAt: number;
  refreshExpiresAt: number;
}
