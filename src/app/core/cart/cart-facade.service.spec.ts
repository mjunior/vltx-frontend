import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthSessionService } from '../auth/auth-session.service';
import { CartApiService } from './cart-api.service';
import { CartFacadeService } from './cart-facade.service';
import { CartStateService } from './cart-state.service';

describe('CartFacadeService', () => {
  let service: CartFacadeService;
  let cartApiSpy: jasmine.SpyObj<CartApiService>;
  let cartStateSpy: jasmine.SpyObj<CartStateService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let routerSpy: jasmine.SpyObj<Router>;
  let authSessionStub: { isAuthenticated: boolean };

  beforeEach(() => {
    cartApiSpy = jasmine.createSpyObj<CartApiService>('CartApiService', ['addItem']);
    cartStateSpy = jasmine.createSpyObj<CartStateService>('CartStateService', [
      'addItemOptimistic',
      'openDrawer',
      'rollbackItem',
      'toggleDrawer'
    ]);
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate'], { url: '/product/p-1' });
    routerSpy.navigate.and.returnValue(Promise.resolve(true));
    authSessionStub = { isAuthenticated: false };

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

  it('should keep optimistic state when backend succeeds', () => {
    authSessionStub.isAuthenticated = true;
    cartApiSpy.addItem.and.returnValue(of({ data: { productId: 'p-1', quantityAdded: 1 } }));

    service.addProduct({ productId: 'p-1', title: 'Produto', unitPrice: 10 });

    expect(cartStateSpy.addItemOptimistic).toHaveBeenCalled();
    expect(cartStateSpy.openDrawer).toHaveBeenCalled();
    expect(cartStateSpy.rollbackItem).not.toHaveBeenCalled();
  });

  it('should rollback optimistic state when backend fails', () => {
    authSessionStub.isAuthenticated = true;
    cartApiSpy.addItem.and.returnValue(throwError(() => new Error('mock')));

    service.addProduct({ productId: 'p-1', title: 'Produto', unitPrice: 10 });

    expect(cartStateSpy.rollbackItem).toHaveBeenCalled();
    expect(snackBarSpy.open).toHaveBeenCalled();
  });
});
