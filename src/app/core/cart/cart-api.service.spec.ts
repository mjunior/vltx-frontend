import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiConfigService } from '../config/api-config.service';
import { CartApiService } from './cart-api.service';

describe('CartApiService', () => {
  let service: CartApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApiConfigService, CartApiService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(CartApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call POST /cart to ensure cart', () => {
    service.ensureCart().subscribe();

    const req = httpMock.expectOne('http://localhost:3000/cart');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush({ data: { cart: { id: 'c1', total_items: 0, subtotal: '0.00', items: [] } } });
  });

  it('should call POST /cart/items to add item', () => {
    service.addItem({ productId: 'p1', quantity: 2 }).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/cart/items');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      cart_item: {
        product_id: 'p1',
        quantity: 2
      }
    });
    req.flush({ data: { cart: { id: 'c1', total_items: 2, subtotal: '10.00', items: [] } } });
  });

  it('should call PATCH /cart/items/:id to update item', () => {
    service.updateItem('ci1', 4).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/cart/items/ci1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ cart_item: { quantity: 4 } });
    req.flush({ data: { cart: { id: 'c1', total_items: 4, subtotal: '20.00', items: [] } } });
  });

  it('should call DELETE /cart/items/:id to remove item', () => {
    service.removeItem('ci1').subscribe();

    const req = httpMock.expectOne('http://localhost:3000/cart/items/ci1');
    expect(req.request.method).toBe('DELETE');
    req.flush({ data: { cart: { id: 'c1', total_items: 0, subtotal: '0.00', items: [] } } });
  });

  it('should call POST /cart/checkout with wallet payment method', () => {
    service.checkout('wallet').subscribe();

    const req = httpMock.expectOne('http://localhost:3000/cart/checkout');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      checkout: {
        payment_method: 'wallet'
      }
    });
    req.flush({
      data: {
        cart: { id: 'c1', total_items: 1, subtotal: '10.00', items: [] },
        order_preparation: {
          source_cart_id: 'c1',
          payment_method: 'wallet',
          currency: 'BRL',
          total_items: 1,
          subtotal: '10.00',
          prepared_at: '2026-03-07T21:01:00Z',
          items: []
        }
      }
    });
  });
});
