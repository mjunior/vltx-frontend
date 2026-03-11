import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminUsersPageComponent } from './admin-users.page';

describe('AdminUsersPageComponent', () => {
  let adminConsoleApiSpy: jasmine.SpyObj<AdminConsoleApiService>;

  beforeEach(async () => {
    adminConsoleApiSpy = jasmine.createSpyObj<AdminConsoleApiService>('AdminConsoleApiService', [
      'listUsers',
    ]);

    await TestBed.configureTestingModule({
      imports: [AdminUsersPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminConsoleApiService, useValue: adminConsoleApiSpy },
      ],
    }).compileComponents();
  });

  it('should load and render users', () => {
    adminConsoleApiSpy.listUsers.and.returnValue(
      of({
        data: {
          users: [
            {
              id: 'user-1',
              email: 'user@example.com',
              active: true,
              verification_status: 'verified',
              created_at: '2026-03-10T06:00:00.000Z',
              updated_at: '2026-03-10T06:00:00.000Z',
            },
          ],
        },
      }),
    );

    const fixture = TestBed.createComponent(AdminUsersPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.users().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('user@example.com');
  });

  it('should show mapped error when loading fails', () => {
    adminConsoleApiSpy.listUsers.and.returnValue(
      throwError(() => ({ error: { error: 'token invalido' } })),
    );

    const fixture = TestBed.createComponent(AdminUsersPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toContain('Sessao administrativa invalida');
  });
});
