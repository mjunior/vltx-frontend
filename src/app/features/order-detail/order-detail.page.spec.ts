import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { OrdersApiService } from '../../core/services/orders-api.service';
import { OrderDetail, OrderDetailResponse } from '../../core/orders/orders.models';
import { OrderDetailPageComponent } from './order-detail.page';

describe('OrderDetailPageComponent', () => {
  let fixture: ComponentFixture<OrderDetailPageComponent>;
  let component: OrderDetailPageComponent;
  let ordersApiSpy: jasmine.SpyObj<OrdersApiService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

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
      'advanceOrder'
    ]);
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);

    const response: OrderDetailResponse = { data: responseData };

    ordersApiSpy.getOrderById.and.returnValue(of(response));
    ordersApiSpy.cancelOrder.and.returnValue(of(response));
    ordersApiSpy.deliverOrder.and.returnValue(of(response));
    ordersApiSpy.contestOrder.and.returnValue(of(response));
    ordersApiSpy.advanceOrder.and.returnValue(of(response));

    await TestBed.configureTestingModule({
      imports: [OrderDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: OrdersApiService, useValue: ordersApiSpy },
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
    expect(host.textContent).toContain('Avancar para confirmado');
    expect(host.textContent).toContain('Fluxo operacional avancou');
    expect(host.textContent).toContain('Seller');
  });
});
