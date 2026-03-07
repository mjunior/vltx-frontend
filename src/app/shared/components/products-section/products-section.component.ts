import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DsButtonComponent } from '../ds-button/ds-button.component';
import { DsProductCardComponent, ProductCardVm } from '../ds-product-card/ds-product-card.component';

@Component({
  selector: 'app-products-section',
  standalone: true,
  imports: [DsButtonComponent, DsProductCardComponent],
  templateUrl: './products-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductsSectionComponent {
  readonly title = input('PRODUTOS');
  readonly label = input('Catálogo');
  readonly sortOptions = input<string[]>(['Mais recentes', 'Menor Preço', 'Maior Preço', 'Relevância']);
  readonly disabledSortOptions = input<string[]>(['Relevância']);
  readonly selectedSort = input<string>('Mais recentes');
  readonly products = input<ProductCardVm[]>([]);

  readonly sortChange = output<string>();
  readonly productSelect = output<ProductCardVm>();
  readonly addToCart = output<ProductCardVm>();
}
