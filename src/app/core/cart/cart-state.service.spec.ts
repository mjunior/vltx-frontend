import { TestBed } from '@angular/core/testing';
import { CartStateService } from './cart-state.service';

describe('CartStateService', () => {
  let service: CartStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartStateService);
  });

  it('should add new item optimistically', () => {
    service.addItemOptimistic({
      productId: 'p-1',
      title: 'Produto',
      unitPrice: 10
    });

    expect(service.items().length).toBe(1);
    expect(service.totalQuantity()).toBe(1);
    expect(service.subtotal()).toBe(10);
  });

  it('should increase quantity when adding existing product', () => {
    service.addItemOptimistic({ productId: 'p-1', title: 'Produto', unitPrice: 10 });
    service.addItemOptimistic({ productId: 'p-1', title: 'Produto', unitPrice: 10, quantity: 2 });

    expect(service.items()[0].quantity).toBe(3);
    expect(service.totalQuantity()).toBe(3);
  });

  it('should rollback item to previous quantity', () => {
    service.addItemOptimistic({ productId: 'p-1', title: 'Produto', unitPrice: 10 });
    const token = service.addItemOptimistic({ productId: 'p-1', title: 'Produto', unitPrice: 10 });

    service.rollbackItem(token);

    expect(service.items()[0].quantity).toBe(1);
  });

  it('should decrement and remove when quantity reaches zero', () => {
    service.addItemOptimistic({ productId: 'p-1', title: 'Produto', unitPrice: 10 });

    service.decrementQty('p-1');

    expect(service.items().length).toBe(0);
  });

  it('should open and close drawer', () => {
    service.openDrawer();
    expect(service.isDrawerOpen()).toBeTrue();

    service.closeDrawer();
    expect(service.isDrawerOpen()).toBeFalse();
  });
});
