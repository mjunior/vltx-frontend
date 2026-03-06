import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { UserStateService } from '../../core/state/user-state.service';
import { ProfileApiService, UpdateProfileRequest } from '../../core/services/profile-api.service';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './profile.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfilePageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly userState = inject(UserStateService);
  private readonly profileApi = inject(ProfileApiService);

  readonly submitting = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly email = computed(() => this.userState.user()?.email ?? '');

  readonly form = this.formBuilder.nonNullable.group({
    name: [''],
    address: ['']
  });

  onSubmit(): void {
    if (this.submitting()) {
      return;
    }

    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.submitting.set(true);

    this.profileApi
      .updateProfile(this.buildPayload())
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          this.form.patchValue({
            name: response.data.name ?? '',
            address: response.data.address ?? ''
          });
          this.successMessage.set('Perfil atualizado com sucesso.');
        },
        error: (error: { error?: { error?: string } }) => {
          this.errorMessage.set(this.mapBackendError(error?.error?.error));
        }
      });
  }

  private buildPayload(): UpdateProfileRequest {
    const { name, address } = this.form.getRawValue();

    return {
      name: this.normalizeOptionalText(name),
      address: this.normalizeOptionalText(address)
    };
  }

  private normalizeOptionalText(value: string): string | null {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private mapBackendError(errorCode?: string): string {
    const errorMap: Record<string, string> = {
      'payload invalido': 'Dados de perfil inválidos. Revise os campos.',
      'token invalido': 'Sessão inválida. Faça login novamente.'
    };

    return errorCode
      ? errorMap[errorCode] ?? 'Não foi possível atualizar o perfil.'
      : 'Erro de conexão com o servidor.';
  }
}
