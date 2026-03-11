import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthApiService } from '../../core/auth/auth-api.service';
import { ResetConfirmationPageComponent } from './reset-confirmation.page';

describe('ResetConfirmationPageComponent', () => {
  let fixture: ComponentFixture<ResetConfirmationPageComponent>;
  let component: ResetConfirmationPageComponent;
  let authApiSpy: jasmine.SpyObj<AuthApiService>;
  let navigateSpy: jasmine.Spy<(commands: readonly unknown[], extras?: unknown) => Promise<boolean>>;

  async function setup(token?: string): Promise<void> {
    authApiSpy = jasmine.createSpyObj<AuthApiService>('AuthApiService', ['confirmPasswordReset']);

    await TestBed.configureTestingModule({
      imports: [ResetConfirmationPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthApiService, useValue: authApiSpy },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(token ? { token } : {}) } }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResetConfirmationPageComponent);
    component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    navigateSpy = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.detectChanges();
  }

  it('should redirect to /reset-password when token is missing', async () => {
    await setup();

    expect(navigateSpy).toHaveBeenCalledWith(['/reset-password']);
  });

  it('should block submit when form is invalid', async () => {
    await setup('abc123');

    component.form.setValue({ password: '123', passwordConfirmation: '123' });
    component.onSubmit();

    expect(authApiSpy.confirmPasswordReset).not.toHaveBeenCalled();
  });

  it('should submit token and passwords and redirect to login on success', async () => {
    await setup('abc123');
    authApiSpy.confirmPasswordReset.and.returnValue(of(void 0));

    component.form.setValue({ password: 'password123', passwordConfirmation: 'password123' });
    component.onSubmit();

    expect(authApiSpy.confirmPasswordReset).toHaveBeenCalledWith({
      token: 'abc123',
      password: 'password123',
      password_confirmation: 'password123'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/login'], {
      queryParams: { passwordReset: 'success' }
    });
  });

  it('should show specific error for invalid token (401)', async () => {
    await setup('abc123');
    authApiSpy.confirmPasswordReset.and.returnValue(throwError(() => ({ status: 401 })));

    component.form.setValue({ password: 'password123', passwordConfirmation: 'password123' });
    component.onSubmit();

    expect(component.submitError()).toContain('Token inválido');
  });

  it('should show specific error for invalid payload (422)', async () => {
    await setup('abc123');
    authApiSpy.confirmPasswordReset.and.returnValue(throwError(() => ({ status: 422 })));

    component.form.setValue({ password: 'password123', passwordConfirmation: 'password123' });
    component.onSubmit();

    expect(component.submitError()).toContain('Dados inválidos');
  });
});
