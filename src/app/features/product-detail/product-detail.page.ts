import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CartFacadeService } from '../../core/cart/cart-facade.service';
import { PublicProductsApiService } from '../../core/services/public-products-api.service';
import { HomePageComponent } from '../home/home.page';

interface ProductDetailVm {
  id: string;
  title: string;
  description: string;
  priceValue: number;
  priceLabel: string;
  originalPriceLabel: string | null;
  stockLabel: string;
  rating: string;
  reviewsLabel: string;
  installmentsLabel: string;
  emoji: string;
}

@Component({
  selector: 'app-product-detail-page',
  standalone: true,
  imports: [HomePageComponent, RouterLink],
  templateUrl: './product-detail.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly publicProductsApi = inject(PublicProductsApiService);
  private readonly cartFacade = inject(CartFacadeService);

  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly product = signal<ProductDetailVm | null>(null);

  ngOnInit(): void {
    const productId = this.route.snapshot.paramMap.get('id');
    if (!productId) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.publicProductsApi.getProductById(productId).subscribe({
      next: (response) => {
        this.product.set(this.mapDetail(response.data.id, response.data.title, response.data.description, response.data.price, response.data.stock_quantity));
        this.loading.set(false);
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.notFound.set(true);
        } else {
          this.errorMessage.set('Não foi possível carregar os detalhes do produto.');
        }
        this.loading.set(false);
      }
    });
  }

  closeModal(): void {
    void this.router.navigateByUrl('/');
  }

  closeOnBackdrop(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.classList.contains('product-detail-overlay')) {
      this.closeModal();
    }
  }

  addCurrentProductToCart(): void {
    const detail = this.product();
    if (!detail) {
      return;
    }

    this.cartFacade.addProduct(
      {
        productId: detail.id,
        title: detail.title,
        unitPrice: detail.priceValue,
        emoji: detail.emoji
      },
      this.router.url
    );
  }

  private mapDetail(id: string, title: string, description: string, price: number, stockQuantity: number): ProductDetailVm {
    const seed = this.hashString(id);
    const rating = (4 + (seed % 10) / 10).toFixed(1);
    const reviews = 140 + (seed % 2200);
    const original = seed % 2 === 0 ? price * 1.18 : null;

    return {
      id,
      title,
      description,
      priceValue: price,
      priceLabel: this.formatCurrency(price),
      originalPriceLabel: original ? this.formatCurrency(original) : null,
      stockLabel: `${stockQuantity} unidades em estoque`,
      rating,
      reviewsLabel: `${reviews} avaliações`,
      installmentsLabel: `ou 12x de ${this.formatCurrency(price / 12)} sem juros`,
      emoji: seed % 2 === 0 ? '📦' : '🎧'
    };
  }

  private formatCurrency(value: number): string {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  private hashString(value: string): number {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
      hash = (hash << 5) - hash + value.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }
}
