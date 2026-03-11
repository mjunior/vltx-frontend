import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthApiService } from '../../core/auth/auth-api.service';
import { AuthSessionService } from '../../core/auth/auth-session.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authApi = inject(AuthApiService);
  private readonly authSession = inject(AuthSessionService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly activeTab = signal<'login' | 'register'>('login');
  readonly loginSubmitting = signal(false);
  readonly registerSubmitting = signal(false);
  readonly loginError = signal<string | null>(null);
  readonly registerError = signal<string | null>(null);
  readonly passwordResetSuccess = signal(this.route.snapshot.queryParamMap.get('passwordReset') === 'success');

  readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  readonly registerForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    passwordConfirmation: ['', [Validators.required, Validators.minLength(8)]]
  });

  setTab(tab: 'login' | 'register'): void {
    this.activeTab.set(tab);
    this.loginError.set(null);
    this.registerError.set(null);
  }

  onLoginSubmit(): void {
    if (this.loginForm.invalid || this.loginSubmitting()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loginError.set(null);
    this.loginSubmitting.set(true);

    this.authApi
      .login(this.loginForm.getRawValue())
      .pipe(finalize(() => this.loginSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.authSession.setSessionFromAuthPayload(response.data);
          void this.router.navigateByUrl(this.getReturnUrl());
        },
        error: (error: { error?: { error?: string } }) => {
          this.loginError.set(this.mapBackendError(error?.error?.error));
        }
      });
  }

  onRegisterSubmit(): void {
    if (this.registerForm.invalid || this.registerSubmitting()) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const values = this.registerForm.getRawValue();
    if (values.password !== values.passwordConfirmation) {
      this.registerError.set('Confirmação de senha diferente da senha.');
      return;
    }

    this.registerError.set(null);
    this.registerSubmitting.set(true);

    this.authApi
      .signup({
        user: {
          email: values.email,
          password: values.password,
          password_confirmation: values.passwordConfirmation
        }
      })
      .pipe(finalize(() => this.registerSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.authSession.setSessionFromAuthPayload(response.data);
          void this.router.navigateByUrl(this.getReturnUrl());
        },
        error: (error: { error?: { error?: string } }) => {
          this.registerError.set(this.mapBackendError(error?.error?.error));
        }
      });
  }

  private mapBackendError(errorCode?: string): string {
    const errorMap: Record<string, string> = {
      'credenciais invalidas': 'E-mail ou senha inválidos.',
      'cadastro invalido': 'Cadastro inválido. Revise os dados e tente novamente.',
      'payload invalido': 'Dados inválidos enviados para autenticação.',
      'token invalido': 'Sessão inválida. Faça login novamente.'
    };

    return errorCode ? errorMap[errorCode] ?? 'Não foi possível concluir a autenticação.' : 'Erro de conexão com o servidor.';
  }

  private getReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl && returnUrl.startsWith('/') ? returnUrl : '/dashboard/home';
  }
}
