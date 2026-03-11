import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiConfigService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly baseUrl = this.resolveBaseUrl();

  buildUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    const normalizedBase = this.baseUrl.replace(/\/+$/, '');
    const normalizedPath = path.replace(/^\/+/, '');
    return `${normalizedBase}/${normalizedPath}`;
  }

  private resolveBaseUrl(): string {
    if (isPlatformServer(this.platformId)) {
      const serverApiBaseUrl = (globalThis as { process?: { env?: Record<string, string | undefined> } })
        .process?.env?.['API_BASE_URL'];
      return serverApiBaseUrl || environment.apiBaseUrl;
    }

    return environment.apiBaseUrl;
  }
}
