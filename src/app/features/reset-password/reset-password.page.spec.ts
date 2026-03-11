import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthApiService } from '../../core/auth/auth-api.service';
import { ResetPasswordPageComponent } from './reset-password.page';

describe('ResetPasswordPageComponent', () => {
  let fixture: ComponentFixture<ResetPasswordPageComponent>;
  let component: ResetPasswordPageComponent;
  let authApiSpy: jasmine.SpyObj<AuthApiService>;

  beforeEach(async () => {
    authApiSpy = jasmine.createSpyObj<AuthApiService>('AuthApiService', ['requestPasswordReset']);

    await TestBed.configureTestingModule({
      imports: [ResetPasswordPageComponent],
      providers: [provideRouter([]), { provide: AuthApiService, useValue: authApiSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(ResetPasswordPageComponent);
    component = fixture.componentInstance;
  });

  it('should submit a valid e-mail to password reset endpoint', () => {
    authApiSpy.requestPasswordReset.and.returnValue(of(void 0));

    component.form.setValue({ email: 'user@example.com' });
    component.onSubmit();

    expect(authApiSpy.requestPasswordReset).toHaveBeenCalledWith({ email: 'user@example.com' });
  });

  it('should show generic success message after accepted response', () => {
    authApiSpy.requestPasswordReset.and.returnValue(of(void 0));

    component.form.setValue({ email: 'user@example.com' });
    component.onSubmit();

    expect(component.submitSuccess()).toBeTrue();
    expect(component.submitError()).toBeNull();
  });

  it('should show error message when request fails', () => {
    authApiSpy.requestPasswordReset.and.returnValue(throwError(() => ({ status: 500 })));

    component.form.setValue({ email: 'user@example.com' });
    component.onSubmit();

    expect(component.submitSuccess()).toBeFalse();
    expect(component.submitError()).toContain('Não foi possível solicitar a redefinição');
  });
});
