import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminUserDetailPageComponent } from './admin-user-detail.page';

describe('AdminUserDetailPageComponent', () => {
  let adminConsoleApiSpy: jasmine.SpyObj<AdminConsoleApiService>;

  beforeEach(async () => {
    adminConsoleApiSpy = jasmine.createSpyObj<AdminConsoleApiService>('AdminConsoleApiService', [
      'getUserById',
      'deactivateUser',
      'updateUser',
      'createBalanceAdjustment',
    ]);

    await TestBed.configureTestingModule({
      imports: [AdminUserDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminConsoleApiService, useValue: adminConsoleApiSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'user-1' }),
            },
          },
        },
      ],
    }).compileComponents();
  });

  it('should render user detail and deactivate user', () => {
    adminConsoleApiSpy.getUserById.and.returnValue(
      of({
        data: {
          id: 'user-1',
          email: 'user@example.com',
          active: true,
          verification_status: 'verified',
          profile: { name: 'Mauricio', address: 'Rua A' },
          wallet: {
            id: 'wallet-1',
            current_balance_cents: 5000,
            updated_at: '2026-03-10T06:00:00.000Z',
          },
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      }),
    );
    adminConsoleApiSpy.deactivateUser.and.returnValue(
      of({ data: { id: 'user-1', active: false } }),
    );
    spyOn(window, 'confirm').and.returnValue(true);

    const fixture = TestBed.createComponent(AdminUserDetailPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.deactivateUser();

    expect(adminConsoleApiSpy.deactivateUser).toHaveBeenCalledWith('user-1');
    expect(fixture.componentInstance.user()?.active).toBeFalse();
  });

  it('should update user via PATCH', () => {
    adminConsoleApiSpy.getUserById.and.returnValue(
      of({
        data: {
          id: 'user-1',
          email: 'user@example.com',
          active: true,
          verification_status: 'unverified',
          profile: { name: null, address: null },
          wallet: {
            id: 'wallet-1',
            current_balance_cents: 5000,
            updated_at: '2026-03-10T06:00:00.000Z',
          },
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      }),
    );
    adminConsoleApiSpy.updateUser.and.returnValue(
      of({
        data: {
          id: 'user-1',
          email: 'updated@example.com',
          active: true,
          verification_status: 'verified',
          profile: { name: 'Novo Nome', address: 'Rua B' },
          wallet: {
            id: 'wallet-1',
            current_balance_cents: 5000,
            updated_at: '2026-03-10T06:00:00.000Z',
          },
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      }),
    );

    const fixture = TestBed.createComponent(AdminUserDetailPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.userForm.setValue({
      email: 'updated@example.com',
      active: true,
      verification_status: 'verified',
      name: 'Novo Nome',
      address: 'Rua B',
    });
    fixture.componentInstance.saveUser();

    expect(adminConsoleApiSpy.updateUser).toHaveBeenCalledWith('user-1', {
      email: 'updated@example.com',
      active: true,
      verification_status: 'verified',
      name: 'Novo Nome',
      address: 'Rua B',
    });
  });

  it('should create credit adjustment and update current balance', () => {
    adminConsoleApiSpy.getUserById.and.returnValue(
      of({
        data: {
          id: 'user-1',
          email: 'user@example.com',
          active: true,
          verification_status: 'verified',
          profile: { name: null, address: null },
          wallet: {
            id: 'wallet-1',
            current_balance_cents: 1000,
            updated_at: '2026-03-10T06:00:00.000Z',
          },
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      }),
    );
    adminConsoleApiSpy.createBalanceAdjustment.and.returnValue(
      of({
        data: {
          user_id: 'user-1',
          current_balance_cents: 3500,
          transaction: {
            id: 'tx-1',
            transaction_type: 'credit',
            amount_cents: 2500,
            balance_after_cents: 3500,
            reference_type: 'admin_adjustment',
            reference_id: 'ref-1',
            metadata: {
              source: 'admin_adjustment',
              reason: 'Ajuste manual',
              note: 'admin:admin@example.com',
            },
            created_at: '2026-03-10T23:00:00.000Z',
          },
        },
      }),
    );

    const fixture = TestBed.createComponent(AdminUserDetailPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.adjustmentForm.setValue({
      transaction_type: 'credit',
      amount_cents: 2500,
      reason: 'Ajuste manual',
    });
    fixture.componentInstance.applyBalanceAdjustment();

    expect(adminConsoleApiSpy.createBalanceAdjustment).toHaveBeenCalledWith('user-1', {
      transaction_type: 'credit',
      amount_cents: 2500,
      reason: 'Ajuste manual',
    });
    expect(fixture.componentInstance.currentBalanceCents()).toBe(3500);
  });

  it('should block debit that exceeds available balance', () => {
    adminConsoleApiSpy.getUserById.and.returnValue(
      of({
        data: {
          id: 'user-1',
          email: 'user@example.com',
          active: true,
          verification_status: 'verified',
          profile: { name: null, address: null },
          wallet: {
            id: 'wallet-1',
            current_balance_cents: 1000,
            updated_at: '2026-03-10T06:00:00.000Z',
          },
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      }),
    );

    const fixture = TestBed.createComponent(AdminUserDetailPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.adjustmentForm.setValue({
      transaction_type: 'debit',
      amount_cents: 5000,
      reason: 'Debito manual',
    });
    fixture.componentInstance.applyBalanceAdjustment();

    expect(adminConsoleApiSpy.createBalanceAdjustment).not.toHaveBeenCalled();
    expect(fixture.componentInstance.balanceError()).toContain(
      'Debito nao pode deixar saldo negativo',
    );
  });

  it('should mark user as not found on 404', () => {
    adminConsoleApiSpy.getUserById.and.returnValue(
      throwError(() => ({ status: 404, error: { error: 'nao encontrado' } })),
    );

    const fixture = TestBed.createComponent(AdminUserDetailPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.notFound()).toBeTrue();
  });
});
