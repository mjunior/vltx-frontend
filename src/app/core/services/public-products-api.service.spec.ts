import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiConfigService } from '../config/api-config.service';
import { PublicProductsApiService } from './public-products-api.service';

describe('PublicProductsApiService', () => {
  let service: PublicProductsApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApiConfigService, PublicProductsApiService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(PublicProductsApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call list endpoint with sort', () => {
    service.listProducts({ sort: 'price_asc' }).subscribe();

    const req = httpMock.expectOne((request) => request.url === 'http://localhost:3000/public/products');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('sort')).toBe('price_asc');
    req.flush({ data: [], meta: { total: 0 } });
  });

  it('should call detail endpoint', () => {
    service.getProductById('abc').subscribe();

    const req = httpMock.expectOne('http://localhost:3000/public/products/abc');
    expect(req.request.method).toBe('GET');
    req.flush({ data: { id: 'abc', title: '', description: '', price: 1, stock_quantity: 1 } });
  });
});
