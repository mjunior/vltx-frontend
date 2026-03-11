import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthApiService } from '../../core/auth/auth-api.service';

@Component({
  selector: 'app-reset-confirmation-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reset-confirmation.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResetConfirmationPageComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authApi = inject(AuthApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly form = this.formBuilder.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(8)]],
    passwordConfirmation: ['', [Validators.required, Validators.minLength(8)]]
  });

  private token: string | null = null;

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');

    if (!this.token) {
      void this.router.navigate(['/reset-password']);
    }
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();

    if (values.password !== values.passwordConfirmation) {
      this.submitError.set('Confirmação de senha diferente da senha.');
      return;
    }

    if (!this.token) {
      void this.router.navigate(['/reset-password']);
      return;
    }

    this.submitting.set(true);
    this.submitError.set(null);

    this.authApi
      .confirmPasswordReset({
        token: this.token,
        password: values.password,
        password_confirmation: values.passwordConfirmation
      })
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigate(['/login'], { queryParams: { passwordReset: 'success' } });
        },
        error: (error: HttpErrorResponse) => {
          this.submitError.set(this.mapError(error.status));
        }
      });
  }

  private mapError(statusCode: number): string {
    if (statusCode === 401) {
      return 'Token inválido, expirado ou já utilizado. Solicite um novo reset de senha.';
    }

    if (statusCode === 422) {
      return 'Dados inválidos. Revise os campos e tente novamente.';
    }

    return 'Não foi possível redefinir sua senha agora. Tente novamente em instantes.';
  }
}
