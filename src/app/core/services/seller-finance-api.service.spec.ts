import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiConfigService } from '../config/api-config.service';
import { SellerFinanceApiService } from './seller-finance-api.service';

describe('SellerFinanceApiService', () => {
  let service: SellerFinanceApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SellerFinanceApiService, ApiConfigService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(SellerFinanceApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call GET /seller/finance', () => {
    service.getFinance().subscribe();

    const request = httpMock.expectOne('http://localhost:3000/seller/finance');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        seller_id: 'seller-1',
        pending_total_cents: 3000,
        pending_total: '30.00',
        credited_total_cents: 9000,
        credited_total: '90.00',
        pending_receivables: [],
        transaction_history: []
      }
    });
  });
});
