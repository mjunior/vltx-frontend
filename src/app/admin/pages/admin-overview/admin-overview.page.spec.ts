import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminOverviewPageComponent } from './admin-overview.page';

describe('AdminOverviewPageComponent', () => {
  let adminConsoleApiSpy: jasmine.SpyObj<AdminConsoleApiService>;

  beforeEach(async () => {
    adminConsoleApiSpy = jasmine.createSpyObj<AdminConsoleApiService>('AdminConsoleApiService', [
      'getDashboardSnapshot',
    ]);

    await TestBed.configureTestingModule({
      imports: [AdminOverviewPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminConsoleApiService, useValue: adminConsoleApiSpy },
      ],
    }).compileComponents();
  });

  it('should load dashboard metrics on init', () => {
    adminConsoleApiSpy.getDashboardSnapshot.and.returnValue(
      of({
        data: {
          window_days: 30,
          starts_at: '2026-02-09T12:00:00Z',
          ends_at: '2026-03-11T12:00:00Z',
          total_users: 120,
          active_users: 115,
          total_orders: 48,
          orders_by_status: {
            paid: 10,
            in_separation: 4,
            confirmed: 6,
            delivered: 20,
            contested: 2,
            refunded: 1,
            canceled: 5,
          },
          gross_volume_cents: 987650,
        },
      }),
    );

    const fixture = TestBed.createComponent(AdminOverviewPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.metrics().length).toBe(4);
    expect(fixture.nativeElement.textContent).toContain('120');
    expect(fixture.nativeElement.textContent).toContain('R$');
  });

  it('should expose error message when dashboard request fails', () => {
    adminConsoleApiSpy.getDashboardSnapshot.and.returnValue(
      throwError(() => ({ error: { error: 'token invalido' } })),
    );

    const fixture = TestBed.createComponent(AdminOverviewPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toContain('Sessao administrativa invalida');
  });
});
