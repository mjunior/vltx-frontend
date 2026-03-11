import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminSessionService } from '../../auth/admin-session.service';
import { AdminShellComponent } from './admin-shell.component';

describe('AdminShellComponent', () => {
  let adminSessionSpy: jasmine.SpyObj<AdminSessionService>;

  beforeEach(async () => {
    adminSessionSpy = jasmine.createSpyObj<AdminSessionService>('AdminSessionService', ['logout'], {
      currentAdmin: { id: 1, email: 'admin@example.com' },
    });
    adminSessionSpy.logout.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [AdminShellComponent],
      providers: [provideRouter([]), { provide: AdminSessionService, useValue: adminSessionSpy }],
    }).compileComponents();
  });

  it('should expose orders and products in admin nav', () => {
    const fixture = TestBed.createComponent(AdminShellComponent);
    fixture.detectChanges();

    const navRoutes = fixture.componentInstance.navItems.map((item) => item.route);
    expect(navRoutes).toContain('/admin/orders');
    expect(navRoutes).toContain('/admin/products');
  });
});
