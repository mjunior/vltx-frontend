import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { AdminAuthApiService } from '../../auth/admin-auth-api.service';
import { AdminVerificationStatus } from '../../auth/admin-auth.models';

@Component({
  selector: 'app-admin-verifications-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './admin-verifications.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminVerificationsPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly adminAuthApi = inject(AdminAuthApiService);

  readonly lookupSubmitting = signal(false);
  readonly lookupError = signal<string | null>(null);
  readonly verification = signal<AdminVerificationStatus | null>(null);

  readonly lookupForm = this.formBuilder.nonNullable.group({
    userId: [0, [Validators.required, Validators.min(1)]],
  });

  onLookupSubmit(): void {
    if (this.lookupForm.invalid || this.lookupSubmitting()) {
      this.lookupForm.markAllAsTouched();
      return;
    }

    this.lookupSubmitting.set(true);
    this.lookupError.set(null);
    this.verification.set(null);

    const { userId } = this.lookupForm.getRawValue();
    this.adminAuthApi
      .getVerificationStatus(userId)
      .pipe(finalize(() => this.lookupSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.verification.set(response.data);
        },
        error: (error: { error?: { error?: string } }) => {
          this.lookupError.set(this.mapError(error?.error?.error));
        },
      });
  }

  private mapError(errorCode?: string): string {
    const errorMap: Record<string, string> = {
      'token invalido': 'Sessão administrativa inválida. Faça login novamente.',
      'payload invalido': 'Não foi possível consultar o status com os dados enviados.',
    };

    return errorCode
      ? (errorMap[errorCode] ?? 'Falha ao consultar o status de verificação.')
      : 'Erro de conexão com o servidor.';
  }
}
