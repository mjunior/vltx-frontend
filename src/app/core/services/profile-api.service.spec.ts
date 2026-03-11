import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiConfigService } from '../config/api-config.service';
import { ProfileApiService } from './profile-api.service';

describe('ProfileApiService', () => {
  let service: ProfileApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProfileApiService, ApiConfigService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(ProfileApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call PATCH /profile', () => {
    service.updateProfile({ name: 'Maria', address: 'Rua 1' }).subscribe();

    const request = httpMock.expectOne('http://localhost:3000/profile');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ name: 'Maria', address: 'Rua 1' });
    request.flush({ data: { id: 'profile-1', name: 'Maria', address: 'Rua 1', photo_url: null } });
  });

  it('should call POST /profile/photo with multipart form data containing only photo', () => {
    const file = new File(['image-data'], 'avatar.jpg', { type: 'image/jpeg' });

    service.uploadProfilePhoto(file).subscribe();

    const request = httpMock.expectOne('http://localhost:3000/profile/photo');
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.has('Content-Type')).toBeFalse();
    expect(request.request.body instanceof FormData).toBeTrue();

    const body = request.request.body as FormData;
    const uploadedFile = body.get('photo') as File;
    expect(uploadedFile).toBeTruthy();
    expect(uploadedFile.name).toBe('avatar.jpg');
    expect(uploadedFile.type).toBe('image/jpeg');

    const keys: string[] = [];
    body.forEach((_, key) => keys.push(key));
    expect(keys).toEqual(['photo']);

    request.flush({
      data: {
        id: 'profile-1',
        name: 'Maria',
        address: 'Rua 1',
        photo_url: 'https://cdn.example.com/profile.jpg'
      }
    });
  });
});
