import { SlicePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminProductDetail } from '../../domain/admin-console.models';
import { formatDateTime } from '../../../core/utils/formatting.utils';

@Component({
  selector: 'app-admin-product-detail-page',
  standalone: true,
  imports: [RouterLink, SlicePipe],
  templateUrl: './admin-product-detail.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminProductDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminConsoleApi = inject(AdminConsoleApiService);

  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly deleting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly mutationError = signal<string | null>(null);
  readonly product = signal<AdminProductDetail | null>(null);

  ngOnInit(): void {
    this.loadProduct();
  }

  retryLoad(): void {
    this.loadProduct();
  }

  softDeleteProduct(): void {
    const currentProduct = this.product();
    if (!currentProduct || currentProduct.deleted_at || this.deleting()) {
      return;
    }

    if (!window.confirm(`Remover globalmente o anuncio "${currentProduct.title}"?`)) {
      return;
    }

    this.deleting.set(true);
    this.mutationError.set(null);

    this.adminConsoleApi
      .softDeleteProduct(currentProduct.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: (response) => {
          this.product.update((product) =>
            product
              ? {
                  ...product,
                  active: false,
                  deleted_at: response.data.deleted_at,
                }
              : product,
          );
        },
        error: (error: { error?: { error?: string } }) => {
          this.mutationError.set(this.mapMutationError(error?.error?.error));
        },
      });
  }

  formatMoney(price: string): string {
    const value = Number.parseFloat(price);
    return Number.isNaN(value)
      ? `R$ ${price}`
      : `R$ ${value.toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
  }

  formatDate(value: string | null): string {
    return value ? formatDateTime(value) : '--';
  }

  private loadProduct(): void {
    const productId = this.route.snapshot.paramMap.get('id');
    if (!productId) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.notFound.set(false);
    this.errorMessage.set(null);
    this.mutationError.set(null);

    this.adminConsoleApi.getProductById(productId).subscribe({
      next: (response) => {
        this.product.set(response.data);
        this.loading.set(false);
      },
      error: (error: { status?: number; error?: { error?: string } }) => {
        this.product.set(null);
        this.loading.set(false);
        if (error.status === 404 || error.error?.error === 'nao encontrado') {
          this.notFound.set(true);
          return;
        }
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
      },
    });
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }
    return 'Nao foi possivel carregar o detalhe do anuncio.';
  }

  private mapMutationError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }
    if (errorCode === 'nao encontrado') {
      return 'Anuncio nao encontrado.';
    }
    if (errorCode === 'payload invalido') {
      return 'Nao foi possivel remover o anuncio devido a dados invalidos.';
    }
    return 'Nao foi possivel remover o anuncio no momento.';
  }
}
