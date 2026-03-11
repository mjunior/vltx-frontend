import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { ProfileApiService, ProfileResponse } from '../../core/services/profile-api.service';
import { UserStateService } from '../../core/state/user-state.service';
import { ProfilePageComponent } from './profile.page';

describe('ProfilePageComponent', () => {
  let fixture: ComponentFixture<ProfilePageComponent>;
  let component: ProfilePageComponent;
  let profileApiSpy: jasmine.SpyObj<ProfileApiService>;
  let authSessionSpy: jasmine.SpyObj<AuthSessionService>;

  beforeEach(async () => {
    profileApiSpy = jasmine.createSpyObj<ProfileApiService>('ProfileApiService', ['updateProfile', 'uploadProfilePhoto']);
    authSessionSpy = jasmine.createSpyObj<AuthSessionService>('AuthSessionService', ['updateCurrentUserProfilePhoto']);

    await TestBed.configureTestingModule({
      imports: [ProfilePageComponent],
      providers: [
        { provide: ProfileApiService, useValue: profileApiSpy },
        { provide: AuthSessionService, useValue: authSessionSpy },
        {
          provide: UserStateService,
          useValue: {
            user: () => ({ id: 1, email: 'seller@example.com', profileId: 10, photoUrl: null })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilePageComponent);
    component = fixture.componentInstance;
  });

  it('should render form with readonly email and empty name/address by default', () => {
    profileApiSpy.updateProfile.and.stub();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const emailInput = host.querySelector('input[type="email"]') as HTMLInputElement;
    const nameInput = host.querySelector('input[formControlName="name"]') as HTMLInputElement;
    const addressInput = host.querySelector('input[formControlName="address"]') as HTMLInputElement;

    expect(emailInput.value).toBe('seller@example.com');
    expect(emailInput.readOnly).toBeTrue();
    expect(nameInput.value).toBe('');
    expect(addressInput.value).toBe('');
  });

  it('should submit normalized payload converting empty strings to null', () => {
    profileApiSpy.updateProfile.and.returnValue(
      new Subject<ProfileResponse>().asObservable() // keep pending only for assertion on payload
    );
    fixture.detectChanges();

    component.form.setValue({ name: '  Maria  ', address: '   ' });
    component.onSubmit();

    expect(profileApiSpy.updateProfile).toHaveBeenCalledWith({
      name: 'Maria',
      address: null
    });
  });

  it('should show success message and keep normalized form values after successful save', () => {
    const response$ = new Subject<ProfileResponse>();
    profileApiSpy.updateProfile.and.returnValue(response$);
    fixture.detectChanges();

    component.form.setValue({ name: 'Maria', address: 'Rua A, 10' });
    component.onSubmit();
    response$.next({
      data: {
        id: 'uuid-profile',
        name: 'Maria Souza',
        address: 'Rua A, 100'
      }
    });
    response$.complete();
    fixture.detectChanges();

    expect(component.successMessage()).toBe('Perfil atualizado com sucesso.');
    expect(component.form.getRawValue()).toEqual({
      name: 'Maria Souza',
      address: 'Rua A, 100'
    });
  });

  it('should map backend invalid payload error', () => {
    profileApiSpy.updateProfile.and.returnValue(throwError(() => ({ error: { error: 'payload invalido' } })));
    fixture.detectChanges();

    component.onSubmit();

    expect(component.errorMessage()).toBe('Dados de perfil inválidos. Revise os campos.');
  });

  it('should map backend token invalid error', () => {
    profileApiSpy.updateProfile.and.returnValue(throwError(() => ({ error: { error: 'token invalido' } })));
    fixture.detectChanges();

    component.onSubmit();

    expect(component.errorMessage()).toBe('Sessão inválida. Faça login novamente.');
  });

  it('should map unknown network error', () => {
    profileApiSpy.updateProfile.and.returnValue(throwError(() => ({})));
    fixture.detectChanges();

    component.onSubmit();

    expect(component.errorMessage()).toBe('Erro de conexão com o servidor.');
  });

  it('should prevent concurrent submissions and keep button disabled while submitting', () => {
    const pending$ = new Subject<{ data: { id: string; name: string | null; address: string | null } }>();
    profileApiSpy.updateProfile.and.returnValue(pending$);
    fixture.detectChanges();

    component.form.setValue({ name: 'Maria', address: 'Rua 1' });
    component.onSubmit();
    component.onSubmit();
    fixture.detectChanges();

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector('button[type="submit"]') as HTMLButtonElement;

    expect(profileApiSpy.updateProfile).toHaveBeenCalledTimes(1);
    expect(component.submitting()).toBeTrue();
    expect(submitButton.disabled).toBeTrue();

    pending$.complete();
    fixture.detectChanges();

    expect(component.submitting()).toBeFalse();
  });

  it('should reject photo with unsupported mime type', () => {
    fixture.detectChanges();
    const file = new File(['x'], 'avatar.gif', { type: 'image/gif' });

    component.onPhotoSelected({ target: { files: [file], value: 'avatar.gif' } } as unknown as Event);

    expect(component.selectedPhotoFile()).toBeNull();
    expect(component.photoErrorMessage()).toBe('Formato inválido. Use JPEG, PNG ou WEBP.');
  });

  it('should reject photo bigger than 5MB', () => {
    fixture.detectChanges();
    const file = new File(['x'], 'avatar.jpg', { type: 'image/jpeg' });
    Object.defineProperty(file, 'size', { value: 5 * 1024 * 1024 + 1 });

    component.onPhotoSelected({ target: { files: [file], value: 'avatar.jpg' } } as unknown as Event);

    expect(component.selectedPhotoFile()).toBeNull();
    expect(component.photoErrorMessage()).toBe('Arquivo muito grande. O limite é 5MB.');
  });

  it('should reject empty file', () => {
    fixture.detectChanges();
    const file = new File([], 'avatar.jpg', { type: 'image/jpeg' });

    component.onPhotoSelected({ target: { files: [file], value: 'avatar.jpg' } } as unknown as Event);

    expect(component.selectedPhotoFile()).toBeNull();
    expect(component.photoErrorMessage()).toBe('Arquivo vazio. Selecione uma imagem com conteúdo.');
  });

  it('should upload selected photo and update user session photo url', () => {
    fixture.detectChanges();
    const file = new File(['image'], 'avatar.png', { type: 'image/png' });
    const response$ = new Subject<ProfileResponse>();
    profileApiSpy.uploadProfilePhoto.and.returnValue(response$);

    component.onPhotoSelected({ target: { files: [file], value: 'avatar.png' } } as unknown as Event);
    component.onUploadPhoto();

    expect(profileApiSpy.uploadProfilePhoto).toHaveBeenCalledWith(file);

    response$.next({
      data: {
        id: 'profile-1',
        name: 'Maria',
        address: 'Rua 1',
        photo_url: 'https://cdn.example.com/avatar.webp'
      }
    });
    response$.complete();

    expect(authSessionSpy.updateCurrentUserProfilePhoto).toHaveBeenCalledWith('https://cdn.example.com/avatar.webp');
    expect(component.photoSuccessMessage()).toBe('Foto de perfil atualizada com sucesso.');
    expect(component.selectedPhotoFile()).toBeNull();
  });

  it('should map upload errors from backend and network', () => {
    fixture.detectChanges();
    const file = new File(['image'], 'avatar.webp', { type: 'image/webp' });
    component.onPhotoSelected({ target: { files: [file], value: 'avatar.webp' } } as unknown as Event);

    profileApiSpy.uploadProfilePhoto.and.returnValue(throwError(() => ({ error: { error: 'payload invalido' } })));
    component.onUploadPhoto();
    expect(component.photoErrorMessage()).toBe('Upload inválido. Verifique formato e tamanho do arquivo.');

    component.onPhotoSelected({ target: { files: [file], value: 'avatar.webp' } } as unknown as Event);
    profileApiSpy.uploadProfilePhoto.and.returnValue(throwError(() => ({ error: { error: 'token invalido' } })));
    component.onUploadPhoto();
    expect(component.photoErrorMessage()).toBe('Sessão inválida. Faça login novamente.');

    component.onPhotoSelected({ target: { files: [file], value: 'avatar.webp' } } as unknown as Event);
    profileApiSpy.uploadProfilePhoto.and.returnValue(throwError(() => ({})));
    component.onUploadPhoto();
    expect(component.photoErrorMessage()).toBe('Erro de conexão com o servidor.');
  });

  it('should prevent concurrent photo uploads', () => {
    fixture.detectChanges();
    const file = new File(['image'], 'avatar.png', { type: 'image/png' });
    const pending$ = new Subject<ProfileResponse>();
    profileApiSpy.uploadProfilePhoto.and.returnValue(pending$);

    component.onPhotoSelected({ target: { files: [file], value: 'avatar.png' } } as unknown as Event);
    component.onUploadPhoto();
    component.onUploadPhoto();

    expect(profileApiSpy.uploadProfilePhoto).toHaveBeenCalledTimes(1);
    expect(component.uploadingPhoto()).toBeTrue();

    pending$.complete();
    expect(component.uploadingPhoto()).toBeFalse();
  });
});
