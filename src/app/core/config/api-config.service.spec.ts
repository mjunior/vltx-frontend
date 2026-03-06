import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { ApiConfigService } from './api-config.service';

describe('ApiConfigService', () => {
  let service: ApiConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApiConfigService);
  });

  it('should build url using api base url', () => {
    expect(service.buildUrl('/users')).toBe(`${environment.apiBaseUrl.replace(/\/+$/, '')}/users`);
  });

  it('should avoid duplicated slashes between base and path', () => {
    expect(service.buildUrl('users')).toBe(`${environment.apiBaseUrl.replace(/\/+$/, '')}/users`);
  });

  it('should return absolute urls without prefixing base url', () => {
    const absoluteUrl = 'https://external.example.com/users';
    expect(service.buildUrl(absoluteUrl)).toBe(absoluteUrl);
  });
});
