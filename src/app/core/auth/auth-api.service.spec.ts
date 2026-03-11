import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiConfigService } from '../config/api-config.service';
import { AuthApiService } from './auth-api.service';

describe('AuthApiService', () => {
  let service: AuthApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthApiService, ApiConfigService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(AuthApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call password reset request endpoint', () => {
    service.requestPasswordReset({ email: 'user@example.com' }).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/auth/password-reset');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'user@example.com' });
    req.flush({}, { status: 202, statusText: 'Accepted' });
  });

  it('should call password reset confirm endpoint', () => {
    service
      .confirmPasswordReset({
        token: 'abc123',
        password: 'password123',
        password_confirmation: 'password123'
      })
      .subscribe();

    const req = httpMock.expectOne('http://localhost:3000/auth/password-reset/confirm');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      token: 'abc123',
      password: 'password123',
      password_confirmation: 'password123'
    });
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
