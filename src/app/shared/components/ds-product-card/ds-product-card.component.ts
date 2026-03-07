import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface ProductCardVm {
  id: string | number;
  title: string;
  category: string;
  price: string;
  priceValue: number;
  originalPrice?: string;
  rating: number;
  reviews: number;
  badge?: string;
  stockLabel?: string;
  emoji?: string;
}

@Component({
  selector: 'app-ds-product-card',
  standalone: true,
  templateUrl: './ds-product-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DsProductCardComponent {
  readonly product = input.required<ProductCardVm>();
  readonly productSelect = output<ProductCardVm>();
  readonly addToCart = output<ProductCardVm>();

  onSelect(): void {
    this.productSelect.emit(this.product());
  }

  onAddToCart(event: MouseEvent): void {
    event.stopPropagation();
    this.addToCart.emit(this.product());
  }
}
