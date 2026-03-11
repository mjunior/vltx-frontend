import { signal, WritableSignal } from '@angular/core';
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
  let userStateStub: { isAuthenticated: () => boolean; user: () => ProfileUser | null };
  let userSignal: WritableSignal<ProfileUser>;
  let router: Router;

  type ProfileUser = {
    id: number;
    email: string;
    profileId: number;
    photoUrl: string | null;
  };

  beforeEach(async () => {
    cartStateSpy = jasmine.createSpyObj<CartStateService>('CartStateService', ['toggleDrawer'], {
      totalQuantity: signal(2).asReadonly()
    });
    cartFacadeSpy = jasmine.createSpyObj<CartFacadeService>('CartFacadeService', ['toggleDrawer']);
    authSessionSpy = jasmine.createSpyObj<AuthSessionService>('AuthSessionService', ['logout']);
    authSessionSpy.logout.and.returnValue(of(void 0));
    const isAuthenticated = signal(true);
    userSignal = signal({
      id: 1,
      email: 'seller@example.com',
      profileId: 10,
      photoUrl: null
    });
    userStateStub = {
      isAuthenticated: isAuthenticated.asReadonly(),
      user: userSignal.asReadonly()
    };

    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([]),
        { provide: CartStateService, useValue: cartStateSpy },
        { provide: CartFacadeService, useValue: cartFacadeSpy },
        { provide: AuthSessionService, useValue: authSessionSpy },
        { provide: UserStateService, useValue: userStateStub }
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

  it('should render fallback initial when there is no profile photo', () => {
    const native = fixture.nativeElement as HTMLElement;

    const fallback = native.querySelector('a[href="/dashboard/home"] span.h-7.w-7');
    expect(fallback?.textContent?.trim()).toBe('S');
  });

  it('should render profile image when photo url exists', () => {
    userSignal.set({
      id: 1,
      email: 'seller@example.com',
      profileId: 10,
      photoUrl: 'https://cdn.example.com/avatar.jpg'
    });
    fixture.detectChanges();

    const native = fixture.nativeElement as HTMLElement;
    const image = native.querySelector('a[href="/dashboard/home"] img') as HTMLImageElement | null;

    expect(image).not.toBeNull();
    expect(image?.src).toContain('https://cdn.example.com/avatar.jpg');
  });
});
