import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminOrdersPageComponent } from './admin-orders.page';

describe('AdminOrdersPageComponent', () => {
  let adminConsoleApiSpy: jasmine.SpyObj<AdminConsoleApiService>;

  beforeEach(async () => {
    adminConsoleApiSpy = jasmine.createSpyObj<AdminConsoleApiService>('AdminConsoleApiService', [
      'listOrders',
    ]);

    await TestBed.configureTestingModule({
      imports: [AdminOrdersPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminConsoleApiService, useValue: adminConsoleApiSpy },
      ],
    }).compileComponents();
  });

  it('should render orders list', () => {
    adminConsoleApiSpy.listOrders.and.returnValue(
      of({
        data: {
          orders: [
            {
              id: 'order-1',
              status: 'delivered',
              actor_role: 'admin',
              available_actions: {
                can_advance: false,
                can_approve_contest: false,
                can_cancel: false,
                can_refund: false,
                can_deliver: false,
                can_contest: false,
                can_rate: false,
              },
            },
          ],
        },
      }),
    );

    const fixture = TestBed.createComponent(AdminOrdersPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.orders().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Entregue');
  });

  it('should show mapped error on failure', () => {
    adminConsoleApiSpy.listOrders.and.returnValue(
      throwError(() => ({ error: { error: 'token invalido' } })),
    );

    const fixture = TestBed.createComponent(AdminOrdersPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toContain('Sessao administrativa invalida');
  });
});
