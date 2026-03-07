import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ProductHorCardComponent, ProductHorCardStatusTone } from '../../shared/components/product-hor-card/product-hor-card.component';
import { ProductApiService, ProductResponseData } from '../../core/services/product-api.service';
import {
  ConfirmProductActionDialogComponent,
  ConfirmProductActionDialogData
} from './confirm-product-action-dialog/confirm-product-action-dialog.component';
import { NewProductDialogComponent } from './new-product-dialog/new-product-dialog.component';

interface SellerProductItem {
  id: string;
  raw: ProductResponseData;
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
export class DashboardProductsPageComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly productApi = inject(ProductApiService);

  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly mutationError = signal<string | null>(null);
  readonly products = signal<SellerProductItem[]>([]);
  readonly busyByProductId = signal<Record<string, 'edit' | 'deactivate' | 'delete' | null>>({});

  ngOnInit(): void {
    this.loadProducts();
  }

  openNewProductModal(): void {
    const dialogRef = this.dialog.open(NewProductDialogComponent, {
      width: '720px',
      maxWidth: '96vw',
      panelClass: 'vltx-dialog-panel',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe((newProduct: ProductResponseData | undefined) => {
      if (!newProduct) {
        return;
      }

      this.mutationError.set(null);
      this.products.update((current) => [this.mapProductToCard(newProduct), ...current]);
    });
  }

  openEditProductModal(productId: string): void {
    const product = this.findProductById(productId);
    if (!product) {
      return;
    }

    this.setBusy(productId, 'edit');
    this.mutationError.set(null);

    const dialogRef = this.dialog.open(NewProductDialogComponent, {
      width: '720px',
      maxWidth: '96vw',
      panelClass: 'vltx-dialog-panel',
      data: { mode: 'edit', product: product.raw }
    });

    dialogRef.afterClosed().subscribe((updated: ProductResponseData | undefined) => {
      this.setBusy(productId, null);
      if (!updated) {
        return;
      }

      this.products.update((current) => current.map((item) => (item.id === productId ? this.mapProductToCard(updated) : item)));
    });
  }

  deactivateProduct(productId: string): void {
    const product = this.findProductById(productId);
    if (!product || !product.raw.active) {
      return;
    }

    this.openConfirmDialog({
      title: 'Desativar anúncio',
      message: `Deseja desativar "${product.title}"?`,
      confirmLabel: 'Confirmar Desativação',
      tone: 'warning'
    }).subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.setBusy(productId, 'deactivate');
      this.mutationError.set(null);

      this.productApi.deactivateProduct(productId).subscribe({
        next: (response) => {
          this.products.update((current) =>
            current.map((item) => (item.id === productId ? this.mapProductToCard(response.data) : item))
          );
          this.setBusy(productId, null);
        },
        error: (error: { error?: { error?: string } }) => {
          this.mutationError.set(this.mapMutationError('deactivate', error?.error?.error));
          this.setBusy(productId, null);
        }
      });
    });
  }

  deleteProduct(productId: string): void {
    const product = this.findProductById(productId);
    if (!product) {
      return;
    }

    this.openConfirmDialog({
      title: 'Deletar anúncio',
      message: `Deseja deletar "${product.title}"? Essa ação remove o anúncio da listagem.`,
      confirmLabel: 'Confirmar Exclusão',
      tone: 'danger'
    }).subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.setBusy(productId, 'delete');
      this.mutationError.set(null);

      this.productApi.deleteProduct(productId).subscribe({
        next: () => {
          this.products.update((current) => current.filter((item) => item.id !== productId));
          this.setBusy(productId, null);
        },
        error: (error: { error?: { error?: string } }) => {
          this.mutationError.set(this.mapMutationError('delete', error?.error?.error));
          this.setBusy(productId, null);
        }
      });
    });
  }

  trackById(_index: number, item: SellerProductItem): string {
    return item.id;
  }

  getBusyAction(productId: string): 'edit' | 'deactivate' | 'delete' | null {
    return this.busyByProductId()[productId] ?? null;
  }

  retryLoad(): void {
    this.loadProducts();
  }

  private mapProductToCard(product: ProductResponseData): SellerProductItem {
    const statusTone = product.active ? (product.stock_quantity <= 3 ? 'warning' : 'success') : 'info';
    const statusLabel = product.active ? (product.stock_quantity <= 3 ? 'ESTOQUE BAIXO' : 'ATIVO') : 'PAUSADO';

    return {
      id: product.id,
      raw: product,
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

  private loadProducts(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.mutationError.set(null);

    this.productApi.listProducts().subscribe({
      next: (response) => {
        this.products.set(response.data.map((product) => this.mapProductToCard(product)));
        this.loading.set(false);
      },
      error: (error: { error?: { error?: string } }) => {
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
        this.loading.set(false);
      }
    });
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessão inválida. Faça login novamente.';
    }
    return 'Não foi possível carregar seus produtos no momento.';
  }

  private mapMutationError(action: 'deactivate' | 'delete', errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessão inválida. Faça login novamente.';
    }
    if (errorCode === 'nao encontrado') {
      return 'Produto não encontrado ou não pertence ao vendedor atual.';
    }
    if (errorCode === 'payload invalido') {
      if (action === 'deactivate') {
        return 'Não foi possível desativar este produto devido a dados inválidos.';
      }
      return 'Não foi possível deletar este produto devido a dados inválidos.';
    }

    return action === 'deactivate'
      ? 'Não foi possível desativar o produto no momento.'
      : 'Não foi possível deletar o produto no momento.';
  }

  private setBusy(productId: string, action: 'edit' | 'deactivate' | 'delete' | null): void {
    this.busyByProductId.update((current) => ({
      ...current,
      [productId]: action
    }));
  }

  private findProductById(productId: string): SellerProductItem | undefined {
    return this.products().find((item) => item.id === productId);
  }

  private openConfirmDialog(data: ConfirmProductActionDialogData) {
    const dialogRef = this.dialog.open(ConfirmProductActionDialogComponent, {
      width: '560px',
      maxWidth: '94vw',
      panelClass: 'vltx-dialog-panel',
      data
    });

    return dialogRef.afterClosed();
  }
}
