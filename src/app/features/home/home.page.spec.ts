import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { PublicProductsApiService } from '../../core/services/public-products-api.service';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { CartFacadeService } from '../../core/cart/cart-facade.service';
import { UserStateService } from '../../core/state/user-state.service';
import { HomePageComponent } from './home.page';

describe('HomePageComponent', () => {
  let fixture: ComponentFixture<HomePageComponent>;
  let component: HomePageComponent;
  let publicProductsApiSpy: jasmine.SpyObj<PublicProductsApiService>;
  let cartFacadeSpy: jasmine.SpyObj<CartFacadeService>;
  let router: Router;

  beforeEach(async () => {
    publicProductsApiSpy = jasmine.createSpyObj<PublicProductsApiService>('PublicProductsApiService', ['listProducts']);
    cartFacadeSpy = jasmine.createSpyObj<CartFacadeService>('CartFacadeService', ['addProduct']);
    publicProductsApiSpy.listProducts.and.returnValue(
      of({
        data: [
          {
            id: 'uuid-1',
            title: 'Produto publico',
            description: 'Descricao',
            price: '1099.00',
            stock_quantity: 5
          }
        ],
        meta: { total: 1 }
      })
    );
    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [
        provideRouter([]),
        { provide: PublicProductsApiService, useValue: publicProductsApiSpy },
        { provide: CartFacadeService, useValue: cartFacadeSpy },
        { provide: DOCUMENT, useValue: document },
        { provide: AuthSessionService, useValue: { logout: () => of(void 0) } },
        { provide: UserStateService, useValue: { isAuthenticated: () => false } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should load public products on init', () => {
    expect(publicProductsApiSpy.listProducts).toHaveBeenCalledWith({ sort: 'newest' });
    expect(component.products().length).toBe(1);
  });

  it('should request api sort when changing sort option', () => {
    component.onSortChange('Menor Preço');

    expect(publicProductsApiSpy.listProducts).toHaveBeenCalledWith({ sort: 'price_asc' });
  });

  it('should navigate to product detail when selecting a product', () => {
    const navigateSpy = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));

    component.onProductSelect({
      id: 'uuid-9',
      title: 'X',
      category: 'Marketplace',
      price: 'R$ 1,00',
      priceValue: 1,
      rating: 4.5,
      reviews: 100
    });

    expect(navigateSpy).toHaveBeenCalledWith(['/product', 'uuid-9']);
  });

  it('should add product to cart using facade', () => {
    component.onProductAddToCart({
      id: 'uuid-9',
      title: 'X',
      category: 'Marketplace',
      price: 'R$ 1,00',
      priceValue: 1,
      rating: 4.5,
      reviews: 100,
      emoji: '📦'
    });

    expect(cartFacadeSpy.addProduct).toHaveBeenCalled();
  });
});
