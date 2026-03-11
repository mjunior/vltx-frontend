import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { UserStateService } from '../../core/state/user-state.service';
import { ProfileApiService, UpdateProfileRequest } from '../../core/services/profile-api.service';

const MAX_PROFILE_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_PROFILE_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './profile.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfilePageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authSession = inject(AuthSessionService);
  private readonly userState = inject(UserStateService);
  private readonly profileApi = inject(ProfileApiService);

  readonly submitting = signal(false);
  readonly uploadingPhoto = signal(false);
  readonly selectedPhotoFile = signal<File | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly photoSuccessMessage = signal<string | null>(null);
  readonly photoErrorMessage = signal<string | null>(null);
  readonly email = computed(() => this.userState.user()?.email ?? '');
  readonly photoUrl = computed(() => this.userState.user()?.photoUrl ?? null);
  readonly profileInitial = computed(() => {
    const email = this.email().trim();
    return email.length > 0 ? email.charAt(0).toUpperCase() : 'U';
  });
  readonly selectedPhotoName = computed(() => this.selectedPhotoFile()?.name ?? null);

  readonly form = this.formBuilder.nonNullable.group({
    name: [''],
    address: ['']
  });

  onPhotoSelected(event: Event): void {
    this.photoSuccessMessage.set(null);
    this.photoErrorMessage.set(null);

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (!file) {
      this.selectedPhotoFile.set(null);
      return;
    }

    if (!(file instanceof File)) {
      this.selectedPhotoFile.set(null);
      input.value = '';
      this.photoErrorMessage.set('Arquivo inválido. Selecione uma imagem válida.');
      return;
    }

    if (file.size <= 0) {
      this.selectedPhotoFile.set(null);
      input.value = '';
      this.photoErrorMessage.set('Arquivo vazio. Selecione uma imagem com conteúdo.');
      return;
    }

    if (!ALLOWED_PROFILE_PHOTO_TYPES.includes(file.type)) {
      this.selectedPhotoFile.set(null);
      input.value = '';
      this.photoErrorMessage.set('Formato inválido. Use JPEG, PNG ou WEBP.');
      return;
    }

    if (file.size > MAX_PROFILE_PHOTO_SIZE_BYTES) {
      this.selectedPhotoFile.set(null);
      input.value = '';
      this.photoErrorMessage.set('Arquivo muito grande. O limite é 5MB.');
      return;
    }

    this.selectedPhotoFile.set(file);
  }

  onUploadPhoto(): void {
    const file = this.selectedPhotoFile();
    if (!file || this.uploadingPhoto()) {
      return;
    }

    this.photoSuccessMessage.set(null);
    this.photoErrorMessage.set(null);
    this.uploadingPhoto.set(true);

    this.profileApi
      .uploadProfilePhoto(file)
      .pipe(finalize(() => this.uploadingPhoto.set(false)))
      .subscribe({
        next: (response) => {
          this.authSession.updateCurrentUserProfilePhoto(response.data.photo_url ?? null);
          this.selectedPhotoFile.set(null);
          this.photoSuccessMessage.set('Foto de perfil atualizada com sucesso.');
        },
        error: (error: { error?: { error?: string } }) => {
          this.photoErrorMessage.set(this.mapProfilePhotoError(error?.error?.error));
        }
      });
  }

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

  private mapProfilePhotoError(errorCode?: string): string {
    const errorMap: Record<string, string> = {
      'payload invalido': 'Upload inválido. Verifique formato e tamanho do arquivo.',
      'token invalido': 'Sessão inválida. Faça login novamente.'
    };

    return errorCode
      ? errorMap[errorCode] ?? 'Não foi possível enviar a foto.'
      : 'Erro de conexão com o servidor.';
  }
}
