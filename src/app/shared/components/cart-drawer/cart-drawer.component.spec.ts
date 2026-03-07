import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CartStateService } from '../../../core/cart/cart-state.service';
import { CartDrawerComponent } from './cart-drawer.component';

describe('CartDrawerComponent', () => {
  let fixture: ComponentFixture<CartDrawerComponent>;
  let cartState: CartStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartDrawerComponent]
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
});
