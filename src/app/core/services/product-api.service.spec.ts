import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductApiService } from './product-api.service';
import { ApiConfigService } from '../config/api-config.service';

describe('ProductApiService', () => {
  let service: ProductApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductApiService,
        ApiConfigService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProductApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call GET /products when listing products', () => {
    service.listProducts().subscribe();

    const request = httpMock.expectOne('http://localhost:3000/products');
    expect(request.request.method).toBe('GET');
    request.flush({ data: [], meta: { total: 0 } });
  });

  it('should call PATCH /products/:id when updating a product', () => {
    service.updateProduct('p-1', { product: { title: 'Novo', price: '99.90', active: true } }).subscribe();

    const request = httpMock.expectOne('http://localhost:3000/products/p-1');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({
      product: { title: 'Novo', price: '99.90', active: true }
    });
    request.flush({
      data: { id: 'p-1', title: 'Novo', description: 'Desc', price: '99.9', stock_quantity: 2, active: true }
    });
  });

  it('should call PATCH /products/:id/deactivate', () => {
    service.deactivateProduct('p-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/products/p-1/deactivate');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({});
    request.flush({
      data: { id: 'p-1', title: 'Novo', description: 'Desc', price: '99.9', stock_quantity: 2, active: false }
    });
  });

  it('should call DELETE /products/:id', () => {
    service.deleteProduct('p-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/products/p-1');
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
