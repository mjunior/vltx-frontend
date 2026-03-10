import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiConfigService } from '../config/api-config.service';
import { OrdersApiService } from './orders-api.service';

describe('OrdersApiService', () => {
  let service: OrdersApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OrdersApiService, ApiConfigService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(OrdersApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call GET /orders', () => {
    service.listOrders().subscribe();

    const request = httpMock.expectOne('http://localhost:3000/orders');
    expect(request.request.method).toBe('GET');
    request.flush({ data: [] });
  });

  it('should normalize GET /orders when backend wraps the collection inside data.orders', () => {
    let responseBody: unknown;

    service.listOrders().subscribe((response) => {
      responseBody = response;
    });

    const request = httpMock.expectOne('http://localhost:3000/orders');
    request.flush({
      data: {
        orders: [
          {
            id: 'ord-1',
            buyer_id: 'buyer-1',
            seller_id: 'seller-1',
            status: 'paid',
            actor_role: 'buyer',
            available_actions: {
              can_advance: false,
              can_approve_contest: false,
              can_cancel: true,
              can_refund: true,
              can_deliver: false,
              can_contest: false,
              can_rate: false
            },
            items: []
          }
        ]
      }
    });

    expect(responseBody).toEqual(
      jasmine.objectContaining({
        data: [jasmine.objectContaining({ id: 'ord-1' })]
      })
    );
  });

  it('should call GET /orders/:id', () => {
    service.getOrderById('ord-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/orders/ord-1');
    expect(request.request.method).toBe('GET');
    request.flush({ data: { id: 'ord-1', items: [], transitions: [] } });
  });

  it('should normalize GET /orders/:id when backend wraps the order inside data.order', () => {
    let responseBody: unknown;

    service.getOrderById('ord-1').subscribe((response) => {
      responseBody = response;
    });

    const request = httpMock.expectOne('http://localhost:3000/orders/ord-1');
    request.flush({
      data: {
        order: {
          id: 'ord-1',
          buyer_id: 'buyer-1',
          seller_id: 'seller-1',
          status: 'paid',
          actor_role: 'buyer',
          available_actions: {
            can_advance: false,
            can_approve_contest: false,
            can_cancel: true,
            can_refund: true,
            can_deliver: false,
            can_contest: false,
            can_rate: false
          },
          items: [],
          transitions: []
        }
      }
    });

    expect(responseBody).toEqual(
      jasmine.objectContaining({
        data: jasmine.objectContaining({ id: 'ord-1' })
      })
    );
  });

  it('should call POST /orders/:id/cancel', () => {
    service.cancelOrder('ord-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/orders/ord-1/cancel');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush({ data: { id: 'ord-1', items: [], transitions: [] } });
  });

  it('should call POST /orders/:id/deliver', () => {
    service.deliverOrder('ord-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/orders/ord-1/deliver');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush({ data: { id: 'ord-1', items: [], transitions: [] } });
  });

  it('should call POST /orders/:id/contest', () => {
    service.contestOrder('ord-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/orders/ord-1/contest');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush({ data: { id: 'ord-1', items: [], transitions: [] } });
  });

  it('should call POST /orders/:id/advance', () => {
    service.advanceOrder('ord-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/orders/ord-1/advance');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush({ data: { id: 'ord-1', items: [], transitions: [] } });
  });

  it('should call POST /orders/:id/approve_contest', () => {
    service.approveContest('ord-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/orders/ord-1/approve_contest');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush({ data: { id: 'ord-1', items: [], transitions: [] } });
  });

  it('should call POST /orders/:order_id/items/:id/rating', () => {
    service.rateOrderItem('ord-1', 'item-1', {
      rating: {
        score: 5,
        comment: 'Produto excelente'
      }
    }).subscribe();

    const request = httpMock.expectOne('http://localhost:3000/orders/ord-1/items/item-1/rating');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      rating: {
        score: 5,
        comment: 'Produto excelente'
      }
    });
    request.flush({
      data: {
        product_rating_id: 'pr-1',
        seller_rating_id: 'sr-1'
      }
    });
  });
});
