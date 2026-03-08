import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthSessionService } from '../auth/auth-session.service';
import { CartApiService } from './cart-api.service';
import { CartFacadeService } from './cart-facade.service';
import { CartStateService } from './cart-state.service';

const cartResponse = {
  data: {
    cart: {
      id: 'cart-1',
      total_items: 1,
      subtotal: '10.00',
      items: [
        {
          id: 'ci-1',
          product_id: 'p-1',
          quantity: 1,
          unit_price: '10.00',
          line_subtotal: '10.00'
        }
      ]
    }
  }
};

describe('CartFacadeService', () => {
  let service: CartFacadeService;
  let cartApiSpy: jasmine.SpyObj<CartApiService>;
  let cartStateSpy: jasmine.SpyObj<CartStateService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let routerSpy: jasmine.SpyObj<Router>;
  let authSessionStub: { isAuthenticated: boolean };

  beforeEach(() => {
    cartApiSpy = jasmine.createSpyObj<CartApiService>('CartApiService', [
      'ensureCart',
      'addItem',
      'updateItem',
      'removeItem',
      'checkout'
    ]);
    cartStateSpy = jasmine.createSpyObj<CartStateService>('CartStateService', [
      'addItemOptimistic',
      'openDrawer',
      'setFromBackendCart',
      'createSnapshot',
      'restoreSnapshot',
      'findByProductId',
      'incrementQty',
      'decrementQty',
      'removeItem',
      'toggleDrawer',
      'clearCart'
    ], {
      isDrawerOpen: signal(false).asReadonly()
    });
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate'], { url: '/product/p-1' });
    routerSpy.navigate.and.returnValue(Promise.resolve(true));
    authSessionStub = { isAuthenticated: false };

    cartStateSpy.createSnapshot.and.returnValue([]);
    cartStateSpy.addItemOptimistic.and.returnValue({ productId: 'p-1', previousQuantity: 0 });

    TestBed.configureTestingModule({
      providers: [
        CartFacadeService,
        { provide: AuthSessionService, useValue: authSessionStub },
        { provide: CartApiService, useValue: cartApiSpy },
        { provide: CartStateService, useValue: cartStateSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });

    service = TestBed.inject(CartFacadeService);
  });

  it('should redirect unauthenticated users to login with returnUrl', () => {
    service.addProduct({ productId: 'p-1', title: 'Produto', unitPrice: 10 });

    expect(snackBarSpy.open).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/product/p-1' } });
    expect(cartStateSpy.addItemOptimistic).not.toHaveBeenCalled();
  });

  it('should ensure cart and sync backend cart on add success', () => {
    authSessionStub.isAuthenticated = true;
    cartApiSpy.ensureCart.and.returnValue(of(cartResponse));
    cartApiSpy.addItem.and.returnValue(of(cartResponse));

    service.addProduct({ productId: 'p-1', title: 'Produto', unitPrice: 10 });

    expect(cartApiSpy.ensureCart).toHaveBeenCalled();
    expect(cartApiSpy.addItem).toHaveBeenCalledWith({ productId: 'p-1', quantity: 1 });
    expect(cartStateSpy.setFromBackendCart).toHaveBeenCalledWith(cartResponse.data.cart);
  });

  it('should rollback and show specific message for add 422', () => {
    authSessionStub.isAuthenticated = true;
    cartApiSpy.ensureCart.and.returnValue(of(cartResponse));
    cartApiSpy.addItem.and.returnValue(throwError(() => new HttpErrorResponse({ status: 422 })));

    service.addProduct({ productId: 'p-1', title: 'Produto', unitPrice: 10 });

    expect(cartStateSpy.restoreSnapshot).toHaveBeenCalled();
    expect(snackBarSpy.open).toHaveBeenCalledWith(
      'Não foi possível adicionar este produto ao carrinho.',
      'Fechar',
      jasmine.objectContaining({
        duration: 4500,
        verticalPosition: 'top',
        horizontalPosition: 'center',
        panelClass: ['vltx-cart-error-snackbar']
      })
    );
  });

  it('should update quantity optimistically and sync backend cart', fakeAsync(() => {
    authSessionStub.isAuthenticated = true;
    cartStateSpy.findByProductId.and.returnValues(
      {
        productId: 'p-1',
        cartItemId: 'ci-1',
        title: 'Produto',
        unitPrice: 10,
        quantity: 1,
        emoji: '📦'
      },
      {
        productId: 'p-1',
        cartItemId: 'ci-1',
        title: 'Produto',
        unitPrice: 10,
        quantity: 2,
        emoji: '📦'
      }
    );
    cartApiSpy.updateItem.and.returnValue(of(cartResponse));

    service.incrementItem('p-1');
    tick(301);

    expect(cartStateSpy.incrementQty).toHaveBeenCalledWith('p-1');
    expect(cartApiSpy.updateItem).toHaveBeenCalledWith('ci-1', 2);
    expect(cartStateSpy.setFromBackendCart).toHaveBeenCalledWith(cartResponse.data.cart);
  }));

  it('should debounce rapid quantity updates into a single request', fakeAsync(() => {
    authSessionStub.isAuthenticated = true;
    cartStateSpy.findByProductId.and.returnValues(
      {
        productId: 'p-1',
        cartItemId: 'ci-1',
        title: 'Produto',
        unitPrice: 10,
        quantity: 1,
        emoji: '📦'
      },
      {
        productId: 'p-1',
        cartItemId: 'ci-1',
        title: 'Produto',
        unitPrice: 10,
        quantity: 2,
        emoji: '📦'
      },
      {
        productId: 'p-1',
        cartItemId: 'ci-1',
        title: 'Produto',
        unitPrice: 10,
        quantity: 3,
        emoji: '📦'
      }
    );
    cartApiSpy.updateItem.and.returnValue(of(cartResponse));

    service.incrementItem('p-1');
    tick(100);
    service.incrementItem('p-1');
    tick(301);

    expect(cartApiSpy.updateItem).toHaveBeenCalledTimes(1);
    expect(cartApiSpy.updateItem).toHaveBeenCalledWith('ci-1', 3);
  }));

  it('should remove item optimistically and recover from 404', () => {
    authSessionStub.isAuthenticated = true;
    cartStateSpy.findByProductId.and.returnValue({
      productId: 'p-1',
      cartItemId: 'ci-1',
      title: 'Produto',
      unitPrice: 10,
      quantity: 1,
      emoji: '📦'
    });
    cartApiSpy.removeItem.and.returnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    cartApiSpy.ensureCart.and.returnValue(of(cartResponse));

    service.removeItem('p-1');

    expect(cartStateSpy.removeItem).toHaveBeenCalledWith('p-1');
    expect(cartStateSpy.restoreSnapshot).toHaveBeenCalled();
    expect(snackBarSpy.open).toHaveBeenCalledWith(
      'Item não está mais disponível no carrinho.',
      'Fechar',
      jasmine.objectContaining({
        duration: 4500,
        verticalPosition: 'top',
        horizontalPosition: 'center',
        panelClass: ['vltx-cart-error-snackbar']
      })
    );
    expect(cartApiSpy.ensureCart).toHaveBeenCalled();
  });

  it('should checkout with wallet and return success result', (done) => {
    authSessionStub.isAuthenticated = true;
    cartApiSpy.ensureCart.and.returnValue(of(cartResponse));
    cartApiSpy.checkout.and.returnValue(
      of({
        data: {
          cart: cartResponse.data.cart,
          order_preparation: {
            source_cart_id: 'cart-1',
            payment_method: 'wallet',
            currency: 'BRL',
            total_items: 1,
            subtotal: '10.00',
            prepared_at: '2026-03-07T21:01:00Z',
            items: []
          }
        }
      })
    );

    service.checkoutWithWallet().subscribe((result) => {
      expect(result.success).toBeTrue();
      expect(cartApiSpy.checkout).toHaveBeenCalledWith('wallet');
      expect(cartStateSpy.clearCart).toHaveBeenCalled();
      done();
    });
  });

  it('should map 422 checkout error to contextual message', (done) => {
    authSessionStub.isAuthenticated = true;
    cartApiSpy.ensureCart.and.returnValue(of(cartResponse));
    cartApiSpy.checkout.and.returnValue(throwError(() => new HttpErrorResponse({ status: 422 })));

    service.checkoutWithWallet().subscribe((result) => {
      expect(result.success).toBeFalse();
      expect(result.errorStatus).toBe(422);
      expect(result.message).toContain('Não foi possível finalizar a compra com carteira');
      done();
    });
  });

  it('should map 404 checkout error to no active cart message', (done) => {
    authSessionStub.isAuthenticated = true;
    cartApiSpy.ensureCart.and.returnValue(of(cartResponse));
    cartApiSpy.checkout.and.returnValue(throwError(() => new HttpErrorResponse({ status: 404 })));

    service.checkoutWithWallet().subscribe((result) => {
      expect(result.success).toBeFalse();
      expect(result.message).toContain('Nenhum carrinho ativo');
      done();
    });
  });

  it('should map 401 checkout error to session-invalid message', (done) => {
    authSessionStub.isAuthenticated = true;
    cartApiSpy.ensureCart.and.returnValue(of(cartResponse));
    cartApiSpy.checkout.and.returnValue(throwError(() => new HttpErrorResponse({ status: 401 })));

    service.checkoutWithWallet().subscribe((result) => {
      expect(result.success).toBeFalse();
      expect(result.message).toContain('Sessão inválida');
      done();
    });
  });
});
