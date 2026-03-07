import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { CartFacadeService } from '../../../core/cart/cart-facade.service';
import { CartStateService } from '../../../core/cart/cart-state.service';
import { UserStateService } from '../../../core/state/user-state.service';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let component: NavbarComponent;
  let cartStateSpy: jasmine.SpyObj<CartStateService>;
  let cartFacadeSpy: jasmine.SpyObj<CartFacadeService>;
  let authSessionSpy: jasmine.SpyObj<AuthSessionService>;
  let router: Router;

  beforeEach(async () => {
    cartStateSpy = jasmine.createSpyObj<CartStateService>('CartStateService', ['toggleDrawer'], {
      totalQuantity: signal(2).asReadonly()
    });
    cartFacadeSpy = jasmine.createSpyObj<CartFacadeService>('CartFacadeService', ['toggleDrawer']);
    authSessionSpy = jasmine.createSpyObj<AuthSessionService>('AuthSessionService', ['logout']);
    authSessionSpy.logout.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([]),
        { provide: CartStateService, useValue: cartStateSpy },
        { provide: CartFacadeService, useValue: cartFacadeSpy },
        { provide: AuthSessionService, useValue: authSessionSpy },
        { provide: UserStateService, useValue: { isAuthenticated: signal(true).asReadonly() } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should show cart quantity badge', () => {
    const native = fixture.nativeElement as HTMLElement;
    expect(native.textContent).toContain('2');
  });

  it('should toggle drawer on cart button click', () => {
    const cartButton = fixture.nativeElement.querySelector('button[aria-label="Abrir carrinho"]') as HTMLButtonElement;
    cartButton.click();

    expect(cartFacadeSpy.toggleDrawer).toHaveBeenCalled();
  });

  it('should logout and navigate to login', () => {
    const navigateSpy = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));

    component.onLogout();

    expect(authSessionSpy.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });
});
