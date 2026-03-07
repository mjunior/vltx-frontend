import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CartFacadeService } from '../../../core/cart/cart-facade.service';
import { CartStateService } from '../../../core/cart/cart-state.service';
import { CartItem } from '../../../core/cart/cart.models';
import { CartCheckoutDialogComponent } from '../cart-checkout-dialog/cart-checkout-dialog.component';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  templateUrl: './cart-drawer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartDrawerComponent {
  private readonly dialog = inject(MatDialog);
  readonly cartState = inject(CartStateService);
  readonly cartFacade = inject(CartFacadeService);

  trackByProductId(_index: number, item: CartItem): string {
    return item.productId;
  }

  formatCurrency(value: number): string {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  openCheckoutModal(): void {
    if (this.cartState.items().length === 0) {
      return;
    }

    const snapshot = this.cartState.items().map((item) => ({ ...item }));
    const subtotal = this.cartState.subtotal();
    const totalQuantity = this.cartState.totalQuantity();

    this.cartState.closeDrawer();

    this.dialog.open(CartCheckoutDialogComponent, {
      width: '860px',
      maxWidth: '95vw',
      panelClass: 'vltx-dialog-panel',
      data: {
        items: snapshot,
        subtotal,
        totalQuantity
      }
    });
  }
}
