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
  readonly title = input('Produtos em destaque');
  readonly label = input('Catálogo');
  readonly sortOptions = input<string[]>(['Relevância', 'Menor Preço', 'Maior Desconto', 'Mais Vendidos']);
  readonly selectedSort = input<string>('Relevância');
  readonly products = input<ProductCardVm[]>([]);

  readonly sortChange = output<string>();
}
