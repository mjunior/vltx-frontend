import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AdminAuthApiService } from '../../auth/admin-auth-api.service';
import { AdminSessionService } from '../../auth/admin-session.service';

@Component({
  selector: 'app-admin-login-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './admin-login.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLoginPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly adminAuthApi = inject(AdminAuthApiService);
  private readonly adminSession = inject(AdminSessionService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loginSubmitting = signal(false);
  readonly loginError = signal<string | null>(null);

  readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onLoginSubmit(): void {
    if (this.loginForm.invalid || this.loginSubmitting()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loginError.set(null);
    this.loginSubmitting.set(true);

    this.adminAuthApi
      .login(this.loginForm.getRawValue())
      .pipe(finalize(() => this.loginSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.adminSession.setSessionFromAuthPayload(response.data);
          void this.router.navigateByUrl(this.getReturnUrl());
        },
        error: (error: { error?: { error?: string } }) => {
          this.loginError.set(this.mapBackendError(error?.error?.error));
        },
      });
  }

  private mapBackendError(errorCode?: string): string {
    const errorMap: Record<string, string> = {
      'credenciais invalidas': 'Credenciais administrativas inválidas.',
      'payload invalido': 'Payload inválido para autenticação administrativa.',
      'token invalido': 'Sessão administrativa inválida. Faça login novamente.',
    };

    return errorCode
      ? (errorMap[errorCode] ?? 'Não foi possível autenticar no ambiente admin.')
      : 'Erro de conexão com o servidor.';
  }

  private getReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl && returnUrl.startsWith('/admin') ? returnUrl : '/admin/overview';
  }
}
