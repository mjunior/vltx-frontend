import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminOrderDetailPageComponent } from './admin-order-detail.page';

describe('AdminOrderDetailPageComponent', () => {
  let adminConsoleApiSpy: jasmine.SpyObj<AdminConsoleApiService>;

  beforeEach(async () => {
    adminConsoleApiSpy = jasmine.createSpyObj<AdminConsoleApiService>('AdminConsoleApiService', [
      'getOrderById',
    ]);

    await TestBed.configureTestingModule({
      imports: [AdminOrderDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminConsoleApiService, useValue: adminConsoleApiSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'order-1' }),
            },
          },
        },
      ],
    }).compileComponents();
  });

  it('should render readonly admin order detail', () => {
    adminConsoleApiSpy.getOrderById.and.returnValue(
      of({
        data: {
          id: 'order-1',
          buyer_id: 'buyer-1',
          seller_id: 'seller-1',
          status: 'delivered',
          actor_role: 'admin',
          available_actions: {
            can_advance: true,
            can_approve_contest: true,
            can_cancel: true,
            can_refund: true,
            can_deliver: true,
            can_contest: true,
            can_rate: true,
          },
          items: [
            {
              id: 'item-1',
              product_id: 'prod-1',
              product_title: 'Produto 1',
              quantity: 2,
              unit_price_cents: 5000,
              line_subtotal_cents: 10000,
              available_actions: { can_rate: true },
            },
          ],
          transitions: [
            {
              id: 'tr-1',
              from_status: 'paid',
              to_status: 'delivered',
              action: 'deliver',
              actor_id: 'admin-1',
              actor_role: 'admin',
              position: 1,
              metadata: null,
              created_at: '2026-03-10T06:00:00.000Z',
            },
          ],
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      }),
    );

    const fixture = TestBed.createComponent(AdminOrderDetailPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.vm()?.items.length).toBe(1);
    expect(fixture.nativeElement.textContent).not.toContain('Cancelar pedido');
    expect(fixture.nativeElement.textContent).toContain('Produto 1');
  });
});
