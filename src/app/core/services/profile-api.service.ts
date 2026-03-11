import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';

export interface UpdateProfileRequest {
  name?: string | null;
  address?: string | null;
}

export interface ProfileResponse {
  data: {
    id: string;
    name: string | null;
    address: string | null;
    photo_url?: string | null;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ProfileApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  updateProfile(payload: UpdateProfileRequest): Observable<ProfileResponse> {
    return this.http.patch<ProfileResponse>(this.apiConfig.buildUrl('/profile'), payload);
  }

  uploadProfilePhoto(file: File): Observable<ProfileResponse> {
    const formData = new FormData();
    formData.append('photo', file, file.name);

    return this.http.post<ProfileResponse>(this.apiConfig.buildUrl('/profile/photo'), formData);
  }
}
