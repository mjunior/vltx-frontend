import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ProductHorCardComponent, ProductHorCardStatusTone } from '../../shared/components/product-hor-card/product-hor-card.component';
import { ProductResponseData } from '../../core/services/product-api.service';
import { NewProductDialogComponent } from './new-product-dialog/new-product-dialog.component';

interface ProductMockItem {
  id: string;
  icon: string;
  title: string;
  meta: string;
  price: string;
  statusLabel: string;
  statusTone: ProductHorCardStatusTone;
}

@Component({
  selector: 'app-dashboard-products-page',
  standalone: true,
  imports: [ProductHorCardComponent],
  templateUrl: './dashboard-products.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardProductsPageComponent {
  private readonly dialog = inject(MatDialog);

  readonly products = signal<ProductMockItem[]>([
    {
      id: 'PRD-1782',
      icon: '🎧',
      title: 'Sony WH-1000XM5 Headphone Bluetooth',
      meta: 'PRODUTO #PRD-1782 • ESTOQUE 12 UN',
      price: 'R$ 1.299',
      statusLabel: 'ATIVO',
      statusTone: 'success'
    },
    {
      id: 'PRD-1601',
      icon: '📱',
      title: 'iPhone 15 Pro 256GB Titânio',
      meta: 'PRODUTO #PRD-1601 • ESTOQUE 3 UN',
      price: 'R$ 6.299',
      statusLabel: 'ESTOQUE BAIXO',
      statusTone: 'warning'
    },
    {
      id: 'PRD-1490',
      icon: '💻',
      title: 'MacBook Air M3 15" 16GB',
      meta: 'PRODUTO #PRD-1490 • ESTOQUE 0 UN',
      price: 'R$ 8.999',
      statusLabel: 'PAUSADO',
      statusTone: 'info'
    }
  ]);

  openNewProductModal(): void {
    const dialogRef = this.dialog.open(NewProductDialogComponent, {
      width: '720px',
      maxWidth: '96vw',
      panelClass: 'vltx-dialog-panel'
    });

    dialogRef.afterClosed().subscribe((newProduct) => {
      if (!newProduct) {
        return;
      }

      this.products.update((current) => [this.mapProductToCard(newProduct), ...current]);
    });
  }

  trackById(_index: number, item: ProductMockItem): string {
    return item.id;
  }

  private mapProductToCard(product: ProductResponseData): ProductMockItem {
    const statusTone = product.active ? (product.stock_quantity <= 3 ? 'warning' : 'success') : 'info';
    const statusLabel = product.active ? (product.stock_quantity <= 3 ? 'ESTOQUE BAIXO' : 'ATIVO') : 'PAUSADO';

    return {
      id: product.id,
      icon: '📦',
      title: product.title,
      meta: `PRODUTO #${product.id} • ESTOQUE ${product.stock_quantity} UN`,
      price: this.toCurrencyLabel(product.price),
      statusLabel,
      statusTone
    };
  }

  private toCurrencyLabel(price: string): string {
    const value = Number.parseFloat(price);
    if (Number.isNaN(value)) {
      return `R$ ${price}`;
    }

    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }
}
