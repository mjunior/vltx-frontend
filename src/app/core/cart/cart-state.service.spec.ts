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

  it('should hydrate items from backend cart payload', () => {
    service.setFromBackendCart({
      id: 'cart-1',
      total_items: 2,
      subtotal: '500.00',
      items: [
        {
          id: 'ci-1',
          product_id: 'p-1',
          quantity: 2,
          unit_price: '250.00',
          line_subtotal: '500.00'
        }
      ]
    });

    expect(service.items().length).toBe(1);
    expect(service.items()[0].cartItemId).toBe('ci-1');
    expect(service.items()[0].title).toBe('Não informado');
    expect(service.subtotal()).toBe(500);
  });

  it('should prioritize nested product object fields when present', () => {
    service.setFromBackendCart({
      id: 'cart-1',
      total_items: 1,
      subtotal: '250.00',
      items: [
        {
          id: 'ci-1',
          product_id: 'p-1',
          quantity: 1,
          unit_price: '250.00',
          line_subtotal: '250.00',
          product: {
            id: 'p-1',
            title: 'Produto do Backend',
            emoji: '🎧'
          }
        }
      ]
    });

    expect(service.items()[0].title).toBe('Produto do Backend');
    expect(service.items()[0].emoji).toBe('🎧');
  });

  it('should clear local cart state and close drawer', () => {
    service.addItemOptimistic({ productId: 'p-1', title: 'Produto', unitPrice: 10, quantity: 2 });
    service.openDrawer();

    service.clearCart();

    expect(service.items().length).toBe(0);
    expect(service.totalQuantity()).toBe(0);
    expect(service.subtotal()).toBe(0);
    expect(service.isDrawerOpen()).toBeFalse();
  });
});
