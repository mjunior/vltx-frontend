import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { OrdersApiService } from '../../core/services/orders-api.service';
import { OrderDetail, OrderDetailResponse } from '../../core/orders/orders.models';
import { SellerFinanceApiService } from '../../core/services/seller-finance-api.service';
import { OrderDetailPageComponent } from './order-detail.page';

describe('OrderDetailPageComponent', () => {
  let fixture: ComponentFixture<OrderDetailPageComponent>;
  let component: OrderDetailPageComponent;
  let ordersApiSpy: jasmine.SpyObj<OrdersApiService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let sellerFinanceApiSpy: jasmine.SpyObj<SellerFinanceApiService>;

  const baseDetail: OrderDetail = {
    id: 'order-1',
    buyer_id: 'buyer-1',
    seller_id: 'seller-1',
    status: 'paid',
    actor_role: 'buyer',
    checkout_group_id: 'group-1',
    orders_count: 2,
    created_at: '2026-03-10T10:00:00Z',
    updated_at: '2026-03-10T10:10:00Z',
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
        product_title: 'Monitor ultrawide',
        quantity: 1,
        unit_price_cents: 125000,
        line_subtotal_cents: 125000,
        available_actions: { can_rate: false }
      }
    ],
    transitions: [
      {
        id: 'transition-1',
        from_status: null,
        to_status: 'paid',
        action: 'checkout',
        actor_id: 'buyer-1',
        actor_role: 'buyer',
        position: 1,
        metadata: null,
        created_at: '2026-03-10T10:00:00Z'
      }
    ]
  };

  async function configure(role: 'buyer' | 'seller', responseData: OrderDetail = baseDetail): Promise<void> {
    ordersApiSpy = jasmine.createSpyObj<OrdersApiService>('OrdersApiService', [
      'getOrderById',
      'cancelOrder',
      'deliverOrder',
      'contestOrder',
      'advanceOrder',
      'approveContest',
      'rateOrderItem'
    ]);
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    sellerFinanceApiSpy = jasmine.createSpyObj<SellerFinanceApiService>('SellerFinanceApiService', ['getFinance']);

    const response: OrderDetailResponse = { data: responseData };

    ordersApiSpy.getOrderById.and.returnValue(of(response));
    ordersApiSpy.cancelOrder.and.returnValue(of(response));
    ordersApiSpy.deliverOrder.and.returnValue(of(response));
    ordersApiSpy.contestOrder.and.returnValue(of(response));
    ordersApiSpy.advanceOrder.and.returnValue(of(response));
    ordersApiSpy.approveContest.and.returnValue(of(response));
    ordersApiSpy.rateOrderItem.and.returnValue(
      of({
        data: {
          product_rating_id: 'pr-1',
          seller_rating_id: 'sr-1'
        }
      })
    );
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
              order_id: 'order-1',
              buyer_id: 'buyer-1',
              amount_cents: 3000,
              amount: '30.00',
              status: 'pending',
              order_status: 'paid'
            }
          ],
          transaction_history: []
        }
      })
    );

    await TestBed.configureTestingModule({
      imports: [OrderDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: OrdersApiService, useValue: ordersApiSpy },
        { provide: SellerFinanceApiService, useValue: sellerFinanceApiSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: { role },
              paramMap: {
                get: (key: string) => (key === 'id' ? 'order-1' : null)
              }
            }
          }
        }
      ]
    }).compileComponents();
  }

  it('should render buyer actions from backend flags', async () => {
    await configure('buyer');

    fixture = TestBed.createComponent(OrderDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Cancelar pedido');
    expect(host.textContent).toContain('estorno automatico');
    expect(host.textContent).not.toContain('Marcar como entregue');
    expect(host.textContent).toContain('Checkout dividido');
  });

  it('should render inline rating form only for eligible buyer items and submit it once', async () => {
    await configure('buyer', {
      ...baseDetail,
      status: 'delivered',
      items: [
        {
          ...baseDetail.items[0],
          available_actions: { can_rate: true }
        }
      ]
    });

    fixture = TestBed.createComponent(OrderDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Avaliar item');

    component.updateRatingComment('item-1', 'Produto excelente');
    component.updateRatingScore('item-1', 5);
    component.submitRating('item-1');
    fixture.detectChanges();

    expect(ordersApiSpy.rateOrderItem).toHaveBeenCalledWith('order-1', 'item-1', {
      rating: {
        score: 5,
        comment: 'Produto excelente'
      }
    });
    expect(host.textContent).toContain('Avaliacao enviada');
  });

  it('should call cancel endpoint when buyer cancels an eligible order', async () => {
    await configure('buyer');

    fixture = TestBed.createComponent(OrderDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCancel();

    expect(ordersApiSpy.cancelOrder).toHaveBeenCalledWith('order-1');
    expect(snackBarSpy.open).toHaveBeenCalled();
  });

  it('should render seller advance action and timeline entries', async () => {
    await configure('seller', {
      ...baseDetail,
      actor_role: 'seller',
      status: 'in_separation',
      available_actions: {
        can_advance: true,
        can_approve_contest: false,
        can_cancel: false,
        can_refund: false,
        can_deliver: false,
        can_contest: false,
        can_rate: false
      },
      transitions: [
        ...baseDetail.transitions,
        {
          id: 'transition-2',
          from_status: 'paid',
          to_status: 'in_separation',
          action: 'advance',
          actor_id: 'seller-1',
          actor_role: 'seller',
          position: 2,
          metadata: null,
          created_at: '2026-03-10T10:05:00Z'
        }
      ]
    });

    fixture = TestBed.createComponent(OrderDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Recebivel pendente');
    expect(host.textContent).toContain('Avancar para confirmado');
    expect(host.textContent).toContain('Fluxo operacional avancou');
    expect(host.textContent).toContain('Seller');
  });

  it('should render approve contest action for contested seller orders and call endpoint', async () => {
    const refundedResponse: OrderDetailResponse = {
      data: {
        ...baseDetail,
        actor_role: 'seller',
        status: 'refunded',
        available_actions: {
          can_advance: false,
          can_approve_contest: false,
          can_cancel: false,
          can_refund: false,
          can_deliver: false,
          can_contest: false,
          can_rate: false
        },
        transitions: [
          ...baseDetail.transitions,
          {
            id: 'transition-approve',
            from_status: 'contested',
            to_status: 'refunded',
            action: 'approve_contest',
            actor_id: 'seller-1',
            actor_role: 'seller',
            position: 2,
            metadata: null,
            created_at: '2026-03-10T10:15:00Z'
          }
        ]
      }
    };

    await configure('seller', {
      ...baseDetail,
      actor_role: 'seller',
      status: 'contested',
      available_actions: {
        can_advance: false,
        can_approve_contest: true,
        can_cancel: false,
        can_refund: false,
        can_deliver: false,
        can_contest: false,
        can_rate: false
      }
    });
    ordersApiSpy.approveContest.and.returnValue(of(refundedResponse));

    fixture = TestBed.createComponent(OrderDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Aprovar contestacao');
    expect(host.textContent).toContain('debita o saldo do vendedor');

    component.onApproveContest();
    fixture.detectChanges();

    expect(ordersApiSpy.approveContest).toHaveBeenCalledWith('order-1');
    expect(component.order()?.status).toBe('refunded');
  });
});
