import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminProductSummary } from '../../domain/admin-console.models';
import { AdminProductCardVm, mapAdminProductToCardVm } from '../../domain/admin-console-ui.utils';

@Component({
  selector: 'app-admin-products-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-products.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminProductsPageComponent implements OnInit {
  private readonly adminConsoleApi = inject(AdminConsoleApiService);

  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly mutationError = signal<string | null>(null);
  readonly products = signal<AdminProductSummary[]>([]);
  readonly busyById = signal<Record<string, boolean>>({});
  readonly cards = computed<AdminProductCardVm[]>(() =>
    this.products().map((product) => mapAdminProductToCardVm(product)),
  );
  readonly removedCount = computed(
    () => this.products().filter((product) => Boolean(product.deleted_at)).length,
  );

  ngOnInit(): void {
    this.loadProducts();
  }

  retryLoad(): void {
    this.loadProducts();
  }

  trackById(_index: number, item: AdminProductCardVm): string {
    return item.id;
  }

  isBusy(productId: string): boolean {
    return Boolean(this.busyById()[productId]);
  }

  softDeleteProduct(productId: string): void {
    const product = this.products().find((item) => item.id === productId);
    if (!product || product.deleted_at || this.isBusy(productId)) {
      return;
    }

    if (!window.confirm(`Remover globalmente o anuncio "${product.title}"?`)) {
      return;
    }

    this.mutationError.set(null);
    this.setBusy(productId, true);

    this.adminConsoleApi
      .softDeleteProduct(productId)
      .pipe(finalize(() => this.setBusy(productId, false)))
      .subscribe({
        next: (response) => {
          this.products.update((current) =>
            current.map((item) =>
              item.id === productId
                ? {
                    ...item,
                    deleted_at: response.data.deleted_at,
                    active: false,
                  }
                : item,
            ),
          );
        },
        error: (error: { error?: { error?: string } }) => {
          this.mutationError.set(this.mapMutationError(error?.error?.error));
        },
      });
  }

  private loadProducts(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.mutationError.set(null);

    this.adminConsoleApi.listProducts().subscribe({
      next: (response) => {
        this.products.set(response.data.products);
        this.loading.set(false);
      },
      error: (error: { error?: { error?: string } }) => {
        this.products.set([]);
        this.loading.set(false);
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
      },
    });
  }

  private setBusy(productId: string, busy: boolean): void {
    this.busyById.update((current) => ({
      ...current,
      [productId]: busy,
    }));
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }

    return 'Nao foi possivel carregar os anuncios para moderacao.';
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
