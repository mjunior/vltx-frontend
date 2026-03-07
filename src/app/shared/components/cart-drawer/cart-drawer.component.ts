import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CartFacadeService } from '../../../core/cart/cart-facade.service';
import { CartStateService } from '../../../core/cart/cart-state.service';
import { CartItem } from '../../../core/cart/cart.models';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  templateUrl: './cart-drawer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartDrawerComponent {
  readonly cartState = inject(CartStateService);
  readonly cartFacade = inject(CartFacadeService);

  trackByProductId(_index: number, item: CartItem): string {
    return item.productId;
  }

  formatCurrency(value: number): string {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
