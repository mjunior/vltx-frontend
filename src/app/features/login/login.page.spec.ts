import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthApiService } from '../../core/auth/auth-api.service';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { LoginPageComponent } from './login.page';

describe('LoginPageComponent', () => {
  let fixture: ComponentFixture<LoginPageComponent>;
  let component: LoginPageComponent;
  let authApiSpy: jasmine.SpyObj<AuthApiService>;
  let authSessionSpy: jasmine.SpyObj<AuthSessionService>;
  let routerSpy: jasmine.SpyObj<Router>;

  async function setup(returnUrl?: string, passwordReset?: string): Promise<void> {
    authApiSpy = jasmine.createSpyObj<AuthApiService>('AuthApiService', ['login', 'signup']);
    authSessionSpy = jasmine.createSpyObj<AuthSessionService>('AuthSessionService', ['setSessionFromAuthPayload']);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigateByUrl']);

    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        { provide: AuthApiService, useValue: authApiSpy },
        { provide: AuthSessionService, useValue: authSessionSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({
                ...(returnUrl ? { returnUrl } : {}),
                ...(passwordReset ? { passwordReset } : {})
              })
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPageComponent);
    component = fixture.componentInstance;
  }

  beforeEach(async () => {
    await setup();
  });

  it('should submit login and navigate to dashboard home', () => {
    authApiSpy.login.and.returnValue(
      of({
        data: {
          id: 1,
          email: 'user@example.com',
          profile_id: 10,
          access_token: 'access',
          refresh_token: 'refresh',
          token_type: 'Bearer',
          access_expires_in: 900,
          refresh_expires_in: 604800
        }
      })
    );
    routerSpy.navigateByUrl.and.returnValue(Promise.resolve(true));

    component.loginForm.setValue({ email: 'user@example.com', password: 'password123' });
    component.onLoginSubmit();

    expect(authApiSpy.login).toHaveBeenCalled();
    expect(authSessionSpy.setSessionFromAuthPayload).toHaveBeenCalled();
    expect(routerSpy.navigateByUrl).toHaveBeenCalledWith('/dashboard/home');
  });

  it('should set backend error message when login fails', () => {
    authApiSpy.login.and.returnValue(throwError(() => ({ error: { error: 'credenciais invalidas' } })));

    component.loginForm.setValue({ email: 'user@example.com', password: 'bad-password' });
    component.onLoginSubmit();

    expect(component.loginError()).toBe('E-mail ou senha inválidos.');
  });

  it('should navigate to returnUrl query param when provided', async () => {
    TestBed.resetTestingModule();
    await setup('/product/uuid-1');

    authApiSpy.login.and.returnValue(
      of({
        data: {
          id: 1,
          email: 'user@example.com',
          profile_id: 10,
          access_token: 'access',
          refresh_token: 'refresh',
          token_type: 'Bearer',
          access_expires_in: 900,
          refresh_expires_in: 604800
        }
      })
    );
    routerSpy.navigateByUrl.and.returnValue(Promise.resolve(true));

    component.loginForm.setValue({ email: 'user@example.com', password: 'password123' });
    component.onLoginSubmit();

    expect(routerSpy.navigateByUrl).toHaveBeenCalledWith('/product/uuid-1');
  });

  it('should show success banner when redirected from password reset flow', async () => {
    TestBed.resetTestingModule();
    await setup(undefined, 'success');

    expect(component.passwordResetSuccess()).toBeTrue();
  });
});
