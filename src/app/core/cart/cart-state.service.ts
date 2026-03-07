import { computed, Injectable, signal } from '@angular/core';
import { AddToCartPayload, BackendCart, CartItem, CartRollbackToken } from './cart.models';

@Injectable({
  providedIn: 'root'
})
export class CartStateService {
  private readonly itemsState = signal<CartItem[]>([]);
  private readonly drawerOpenState = signal(false);

  readonly items = this.itemsState.asReadonly();
  readonly isDrawerOpen = this.drawerOpenState.asReadonly();
  readonly totalQuantity = computed(() => this.itemsState().reduce((acc, item) => acc + item.quantity, 0));
  readonly subtotal = computed(() => this.itemsState().reduce((acc, item) => acc + item.quantity * item.unitPrice, 0));

  openDrawer(): void {
    this.drawerOpenState.set(true);
  }

  closeDrawer(): void {
    this.drawerOpenState.set(false);
  }

  toggleDrawer(): void {
    this.drawerOpenState.update((open) => !open);
  }

  setFromBackendCart(cart: BackendCart): void {
    this.itemsState.set(
      cart.items.map((item) => ({
        productId: item.product_id,
        cartItemId: item.id,
        title: item.product?.title?.trim() || item.title?.trim() || 'Não informado',
        unitPrice: this.toNumber(item.unit_price),
        quantity: item.quantity,
        emoji: item.product?.emoji ?? item.emoji ?? '📦'
      }))
    );
  }

  createSnapshot(): CartItem[] {
    return this.itemsState().map((item) => ({ ...item }));
  }

  restoreSnapshot(snapshot: CartItem[]): void {
    this.itemsState.set(snapshot.map((item) => ({ ...item })));
  }

  findByProductId(productId: string): CartItem | undefined {
    return this.itemsState().find((item) => item.productId === productId);
  }

  addItemOptimistic(payload: AddToCartPayload): CartRollbackToken {
    const quantityToAdd = payload.quantity ?? 1;
    let previousQuantity = 0;

    this.itemsState.update((items) => {
      const existing = items.find((item) => item.productId === payload.productId);
      if (existing) {
        previousQuantity = existing.quantity;
        return items.map((item) =>
          item.productId === payload.productId ? { ...item, quantity: item.quantity + quantityToAdd } : item
        );
      }

      return [
        ...items,
        {
          productId: payload.productId,
          cartItemId: undefined,
          title: payload.title,
          unitPrice: payload.unitPrice,
          quantity: quantityToAdd,
          emoji: payload.emoji ?? '📦'
        }
      ];
    });

    return {
      productId: payload.productId,
      previousQuantity
    };
  }

  rollbackItem(token: CartRollbackToken): void {
    this.itemsState.update((items) =>
      items.flatMap((item) => {
        if (item.productId !== token.productId) {
          return [item];
        }
        if (token.previousQuantity <= 0) {
          return [];
        }
        return [{ ...item, quantity: token.previousQuantity }];
      })
    );
  }

  incrementQty(productId: string): void {
    this.itemsState.update((items) =>
      items.map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item))
    );
  }

  decrementQty(productId: string): void {
    this.itemsState.update((items) =>
      items.flatMap((item) => {
        if (item.productId !== productId) {
          return [item];
        }
        if (item.quantity <= 1) {
          return [];
        }
        return [{ ...item, quantity: item.quantity - 1 }];
      })
    );
  }

  removeItem(productId: string): void {
    this.itemsState.update((items) => items.filter((item) => item.productId !== productId));
  }

  clearCart(): void {
    this.itemsState.set([]);
    this.drawerOpenState.set(false);
  }

  private toNumber(value: string): number {
    const parsed = Number.parseFloat(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
}
