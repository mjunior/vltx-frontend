import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { OrdersApiService } from '../../core/services/orders-api.service';
import { OrdersListResponse } from '../../core/orders/orders.models';
import { SellerFinanceApiService } from '../../core/services/seller-finance-api.service';
import { DashboardOrdersPageComponent } from './dashboard-orders.page';

describe('DashboardOrdersPageComponent', () => {
  let fixture: ComponentFixture<DashboardOrdersPageComponent>;
  let component: DashboardOrdersPageComponent;
  let ordersApiSpy: jasmine.SpyObj<OrdersApiService>;
  let sellerFinanceApiSpy: jasmine.SpyObj<SellerFinanceApiService>;

  const ordersResponse: OrdersListResponse = {
    data: [
      {
        id: 'buyer-order-1',
        buyer_id: 'buyer-1',
        seller_id: 'seller-1',
        status: 'paid',
        actor_role: 'buyer',
        checkout_group_id: 'group-1',
        orders_count: 2,
        created_at: '2026-03-10T10:00:00Z',
        updated_at: '2026-03-10T10:00:00Z',
        available_actions: {
          can_advance: false,
          can_approve_contest: false,
          can_cancel: true,
          can_refund: true,
          can_deliver: false,
          can_contest: false,
          can_rate: false
        },
        items: [
          {
            id: 'item-1',
            product_id: 'product-1',
            product_title: 'Teclado mecanico',
            quantity: 1,
            unit_price_cents: 19900,
            line_subtotal_cents: 19900,
            available_actions: { can_rate: false }
          }
        ]
      },
      {
        id: 'seller-order-1',
        buyer_id: 'buyer-2',
        seller_id: 'seller-1',
        status: 'in_separation',
        actor_role: 'seller',
        checkout_group_id: null,
        orders_count: 1,
        created_at: '2026-03-10T10:05:00Z',
        updated_at: '2026-03-10T10:05:00Z',
        available_actions: {
          can_advance: true,
          can_approve_contest: false,
          can_cancel: false,
          can_refund: false,
          can_deliver: false,
          can_contest: false,
          can_rate: false
        },
        items: [
          {
            id: 'item-2',
            product_id: 'product-2',
            product_title: 'Mouse gamer',
            quantity: 2,
            unit_price_cents: 9900,
            line_subtotal_cents: 19800,
            available_actions: { can_rate: false }
          }
        ]
      }
    ]
  };

  async function configure(role: 'buyer' | 'seller'): Promise<void> {
    ordersApiSpy = jasmine.createSpyObj<OrdersApiService>('OrdersApiService', ['listOrders']);
    sellerFinanceApiSpy = jasmine.createSpyObj<SellerFinanceApiService>('SellerFinanceApiService', ['getFinance']);
    sellerFinanceApiSpy.getFinance.and.returnValue(
      of({
        data: {
          seller_id: 'seller-1',
          pending_total_cents: 3000,
          pending_total: '30.00',
          credited_total_cents: 9000,
          credited_total: '90.00',
          pending_receivables: [
            {
              order_id: 'seller-order-1',
              buyer_id: 'buyer-2',
              amount_cents: 3000,
              amount: '30.00',
              status: 'pending',
              order_status: 'paid'
            }
          ],
          transaction_history: [
            {
              order_id: 'seller-order-1',
              amount_cents: 9000,
              amount: '90.00',
              transaction_type: 'credit',
              order_status: 'delivered'
            }
          ]
        }
      })
    );

    await TestBed.configureTestingModule({
      imports: [DashboardOrdersPageComponent],
      providers: [
        provideRouter([]),
        { provide: OrdersApiService, useValue: ordersApiSpy },
        { provide: SellerFinanceApiService, useValue: sellerFinanceApiSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: { role }
            }
          }
        }
      ]
    }).compileComponents();
  }

  it('should render only buyer orders and show split checkout education', async () => {
    await configure('buyer');
    ordersApiSpy.listOrders.and.returnValue(of(ordersResponse));

    fixture = TestBed.createComponent(DashboardOrdersPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.orders().length).toBe(1);
    expect(component.orders()[0].id).toBe('buyer-order-1');

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Minhas Compras');
    expect(host.textContent).toContain('Um unico checkout pode virar varios pedidos');
    expect(host.textContent).not.toContain('Mouse gamer');
  });

  it('should render seller operational cta when can_advance is true', async () => {
    await configure('seller');
    ordersApiSpy.listOrders.and.returnValue(of(ordersResponse));

    fixture = TestBed.createComponent(DashboardOrdersPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.orders().length).toBe(1);
    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Vendas');
    expect(host.textContent).toContain('Total pendente');
    expect(host.textContent).toContain('Recebiveis pendentes');
    expect(host.textContent).toContain('Creditos liberados');
    expect(host.textContent).toContain('Avancar para confirmado');
    expect(host.textContent).not.toContain('Teclado mecanico');
  });

  it('should render retry state when api fails', async () => {
    await configure('buyer');
    ordersApiSpy.listOrders.and.returnValue(throwError(() => ({ error: { error: 'token invalido' } })));

    fixture = TestBed.createComponent(DashboardOrdersPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Sessao invalida. Faca login novamente.');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Tentar novamente');
  });

  it('should keep seller orders visible when finance request fails', async () => {
    await configure('seller');
    ordersApiSpy.listOrders.and.returnValue(of(ordersResponse));
    sellerFinanceApiSpy.getFinance.and.returnValue(throwError(() => ({ error: { error: 'payload invalido' } })));

    fixture = TestBed.createComponent(DashboardOrdersPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(component.orders().length).toBe(1);
    expect(host.textContent).toContain('Nao foi possivel carregar o financeiro seller no momento.');
    expect(host.textContent).toContain('Mouse gamer');
  });

  it('should render approve contest cta for contested seller orders', async () => {
    await configure('seller');
    ordersApiSpy.listOrders.and.returnValue(
      of({
        data: [
          {
            ...ordersResponse.data[1],
            status: 'contested',
            available_actions: {
              ...ordersResponse.data[1].available_actions,
              can_advance: false,
              can_approve_contest: true
            }
          }
        ]
      })
    );

    fixture = TestBed.createComponent(DashboardOrdersPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Aprovar contestacao');
  });
});
