import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiConfigService } from '../config/api-config.service';
import { WalletApiService } from './wallet-api.service';

describe('WalletApiService', () => {
  let service: WalletApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WalletApiService, ApiConfigService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(WalletApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call GET /wallet', () => {
    service.getWallet().subscribe();

    const request = httpMock.expectOne('http://localhost:3000/wallet');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        id: 'wallet-1',
        current_balance_cents: 125000,
        created_at: '2026-03-08T02:10:00.000Z',
        updated_at: '2026-03-08T03:58:06.000Z'
      }
    });
  });

  it('should call GET /wallet/transactions', () => {
    service.getTransactions().subscribe();

    const request = httpMock.expectOne('http://localhost:3000/wallet/transactions');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        transactions: []
      }
    });
  });
});
