import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { WalletApiService, WalletResponse, WalletTransactionsResponse } from '../../core/services/wallet-api.service';
import { DashboardWalletPageComponent } from './dashboard-wallet.page';

describe('DashboardWalletPageComponent', () => {
  let fixture: ComponentFixture<DashboardWalletPageComponent>;
  let component: DashboardWalletPageComponent;
  let walletApiSpy: jasmine.SpyObj<WalletApiService>;

  const walletResponse: WalletResponse = {
    data: {
      id: 'wallet-1',
      current_balance_cents: 125000,
      created_at: '2026-03-08T02:10:00.000Z',
      updated_at: '2026-03-08T03:58:06.000Z'
    }
  };

  const transactionsResponse: WalletTransactionsResponse = {
    data: {
      transactions: [
        {
          id: 'tx-older',
          transaction_type: 'credit',
          amount_cents: 125000,
          balance_after_cents: 125000,
          reference_type: 'seed',
          reference_id: 'seed-1',
          created_at: '2026-03-08T03:20:00.000Z'
        },
        {
          id: 'tx-newer',
          transaction_type: 'debit',
          amount_cents: 25990,
          balance_after_cents: 99010,
          reference_type: 'cart_checkout',
          reference_id: 'checkout-1',
          created_at: '2026-03-08T03:40:10.000Z'
        }
      ]
    }
  };

  beforeEach(async () => {
    walletApiSpy = jasmine.createSpyObj<WalletApiService>('WalletApiService', ['getWallet', 'getTransactions']);

    let timestamp = 0;
    let frameId = 0;
    spyOn(window, 'requestAnimationFrame').and.callFake((callback: FrameRequestCallback): number => {
      timestamp += 600;
      callback(timestamp);
      frameId += 1;
      return frameId;
    });
    spyOn(window, 'cancelAnimationFrame').and.stub();

    await TestBed.configureTestingModule({
      imports: [DashboardWalletPageComponent],
      providers: [{ provide: WalletApiService, useValue: walletApiSpy }]
    }).compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(DashboardWalletPageComponent);
    component = fixture.componentInstance;
  }

  it('should render loading state initially', () => {
    walletApiSpy.getWallet.and.returnValue(new Subject<WalletResponse>().asObservable());
    walletApiSpy.getTransactions.and.returnValue(new Subject<WalletTransactionsResponse>().asObservable());

    createComponent();
    fixture.detectChanges();

    expect(component.state()).toBe('loading');
    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Saldo disponivel');
  });

  it('should render formatted balance and table after successful load', () => {
    walletApiSpy.getWallet.and.returnValue(of(walletResponse));
    walletApiSpy.getTransactions.and.returnValue(of(transactionsResponse));

    createComponent();
    fixture.detectChanges();

    expect(component.state()).toBe('success');
    expect(component.displayBalance()).toBe(1250);

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('R$ 1.250,00');
    expect(host.textContent).toContain('Checkout do carrinho');
    expect(host.textContent).toContain('Carga inicial');
  });

  it('should sort transactions by created_at desc', () => {
    walletApiSpy.getWallet.and.returnValue(of(walletResponse));
    walletApiSpy.getTransactions.and.returnValue(of(transactionsResponse));

    createComponent();
    fixture.detectChanges();

    expect(component.transactions().map((item) => item.id)).toEqual(['tx-newer', 'tx-older']);
  });

  it('should apply pills for credit and debit', () => {
    walletApiSpy.getWallet.and.returnValue(of(walletResponse));
    walletApiSpy.getTransactions.and.returnValue(of(transactionsResponse));

    createComponent();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const pills = Array.from(host.querySelectorAll('tbody span')).map((element) => element.textContent?.trim());
    expect(pills).toEqual(['Saida', 'Entrada']);
  });

  it('should show empty state when transactions list is empty', () => {
    walletApiSpy.getWallet.and.returnValue(of(walletResponse));
    walletApiSpy.getTransactions.and.returnValue(of({ data: { transactions: [] } }));

    createComponent();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nenhuma transacao');
  });

  it('should show error banner and retry load', () => {
    walletApiSpy.getWallet.and.returnValues(
      throwError(() => ({ error: { error: 'token invalido' } })),
      of(walletResponse)
    );
    walletApiSpy.getTransactions.and.returnValues(
      throwError(() => ({ error: { error: 'token invalido' } })),
      of(transactionsResponse)
    );

    createComponent();
    fixture.detectChanges();

    expect(component.state()).toBe('error');
    const host = fixture.nativeElement as HTMLElement;
    const retryButton = Array.from(host.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Tentar novamente')
    ) as HTMLButtonElement;

    expect(retryButton).toBeDefined();
    retryButton.click();
    fixture.detectChanges();

    expect(walletApiSpy.getWallet).toHaveBeenCalledTimes(2);
    expect(walletApiSpy.getTransactions).toHaveBeenCalledTimes(2);
    expect(component.state()).toBe('success');
  });
});
