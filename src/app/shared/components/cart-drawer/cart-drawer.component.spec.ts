import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { CartFacadeService } from '../../../core/cart/cart-facade.service';
import { CartStateService } from '../../../core/cart/cart-state.service';
import { CartCheckoutDialogComponent } from '../cart-checkout-dialog/cart-checkout-dialog.component';
import { CartDrawerComponent } from './cart-drawer.component';

describe('CartDrawerComponent', () => {
  let fixture: ComponentFixture<CartDrawerComponent>;
  let cartState: CartStateService;
  let cartFacadeSpy: jasmine.SpyObj<CartFacadeService>;
  let matDialogSpy: jasmine.SpyObj<MatDialog>;

  beforeEach(async () => {
    cartFacadeSpy = jasmine.createSpyObj<CartFacadeService>('CartFacadeService', ['incrementItem', 'decrementItem', 'removeItem']);
    matDialogSpy = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      imports: [CartDrawerComponent],
      providers: [
        { provide: CartFacadeService, useValue: cartFacadeSpy },
        { provide: MatDialog, useValue: matDialogSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CartDrawerComponent);
    cartState = TestBed.inject(CartStateService);
  });

  it('should render cart item and total', () => {
    cartState.addItemOptimistic({
      productId: 'p-1',
      title: 'Produto A',
      unitPrice: 20,
      quantity: 2,
      emoji: '📦'
    });
    cartState.openDrawer();
    fixture.detectChanges();

    const native = fixture.nativeElement as HTMLElement;
    expect(native.textContent).toContain('Produto A');
    expect(native.textContent).toContain('R$ 40,00');
  });

  it('should close drawer when clicking overlay', () => {
    cartState.openDrawer();
    fixture.detectChanges();

    const overlay = fixture.nativeElement.querySelector('div') as HTMLDivElement;
    overlay.click();

    expect(cartState.isDrawerOpen()).toBeFalse();
  });

  it('should call facade to increment quantity', () => {
    cartState.setFromBackendCart({
      id: 'cart-1',
      total_items: 1,
      subtotal: '20.00',
      items: [
        {
          id: 'ci-1',
          product_id: 'p-1',
          quantity: 1,
          unit_price: '20.00',
          line_subtotal: '20.00',
          title: 'Produto A'
        }
      ]
    });
    cartState.openDrawer();
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button[aria-label="Aumentar quantidade"]');
    (buttons[0] as HTMLButtonElement).click();

    expect(cartFacadeSpy.incrementItem).toHaveBeenCalledWith('p-1');
  });

  it('should close drawer and open checkout modal', () => {
    cartState.addItemOptimistic({
      productId: 'p-1',
      title: 'Produto A',
      unitPrice: 20,
      quantity: 1,
      emoji: '📦'
    });
    cartState.openDrawer();
    fixture.detectChanges();

    const checkoutButton = fixture.nativeElement.querySelector('button[aria-label=\"Finalizar compra\"]') as HTMLButtonElement;
    checkoutButton.click();

    expect(cartState.isDrawerOpen()).toBeFalse();
    expect(matDialogSpy.open).toHaveBeenCalledWith(
      CartCheckoutDialogComponent,
      jasmine.objectContaining({
        panelClass: 'vltx-dialog-panel'
      })
    );
  });
});
