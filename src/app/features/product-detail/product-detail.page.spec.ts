import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { PublicProductsApiService } from '../../core/services/public-products-api.service';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { CartFacadeService } from '../../core/cart/cart-facade.service';
import { UserStateService } from '../../core/state/user-state.service';
import { ProductDetailPageComponent } from './product-detail.page';

describe('ProductDetailPageComponent', () => {
  let fixture: ComponentFixture<ProductDetailPageComponent>;
  let component: ProductDetailPageComponent;
  let router: Router;
  let publicProductsApiSpy: jasmine.SpyObj<PublicProductsApiService>;
  let cartFacadeSpy: jasmine.SpyObj<CartFacadeService>;

  beforeEach(async () => {
    publicProductsApiSpy = jasmine.createSpyObj<PublicProductsApiService>('PublicProductsApiService', [
      'getProductById',
      'listProducts'
    ]);
    cartFacadeSpy = jasmine.createSpyObj<CartFacadeService>('CartFacadeService', ['addProduct']);
    publicProductsApiSpy.listProducts.and.returnValue(of({ data: [], meta: { total: 0 } }));
    publicProductsApiSpy.getProductById.and.returnValue(
      of({
        data: {
          id: 'uuid-1',
          title: 'Produto detalhe',
          description: 'Descricao',
          price: 1200,
          stock_quantity: 4
        }
      })
    );

    await TestBed.configureTestingModule({
      imports: [ProductDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: PublicProductsApiService, useValue: publicProductsApiSpy },
        { provide: CartFacadeService, useValue: cartFacadeSpy },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'uuid-1' }) } } },
        { provide: AuthSessionService, useValue: { logout: () => of(void 0) } },
        { provide: UserStateService, useValue: { isAuthenticated: () => false } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetailPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should load product detail by route id', () => {
    expect(publicProductsApiSpy.getProductById).toHaveBeenCalledWith('uuid-1');
    expect(component.product()).not.toBeNull();
  });

  it('should close modal and navigate to home', () => {
    const navigateSpy = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));
    component.closeModal();
    expect(navigateSpy).toHaveBeenCalledWith('/');
  });

  it('should set notFound on 404', async () => {
    publicProductsApiSpy.getProductById.and.returnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    const localFixture = TestBed.createComponent(ProductDetailPageComponent);
    const localComponent = localFixture.componentInstance;
    localFixture.detectChanges();

    expect(localComponent.notFound()).toBeTrue();
  });

  it('should add current product to cart', () => {
    component.addCurrentProductToCart();

    expect(cartFacadeSpy.addProduct).toHaveBeenCalled();
  });
});
