import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface ProductCardVm {
  id: number;
  title: string;
  category: string;
  price: string;
  originalPrice?: string;
  rating: number;
  reviews: number;
  badge?: string;
  stockLabel?: string;
}

@Component({
  selector: 'app-ds-product-card',
  standalone: true,
  templateUrl: './ds-product-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DsProductCardComponent {
  readonly product = input.required<ProductCardVm>();
}
