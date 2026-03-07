import { computed, Injectable, signal } from '@angular/core';
import { AddToCartPayload, CartItem, CartRollbackToken } from './cart.models';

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
}
