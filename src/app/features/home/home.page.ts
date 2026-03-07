import { ChangeDetectionStrategy, Component, Inject, OnInit, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { PublicLayoutComponent } from '../../shared/layouts/public-layout/public-layout.component';
import {
  HeroFeature,
  HeroSectionComponent,
  HeroStat
} from '../../shared/components/hero-section/hero-section.component';
import {
  CategoryFilterBarComponent,
  CategoryFilterItem
} from '../../shared/components/category-filter-bar/category-filter-bar.component';
import { ProductsSectionComponent } from '../../shared/components/products-section/products-section.component';
import { ProductCardVm } from '../../shared/components/ds-product-card/ds-product-card.component';
import { NavCategoryLink } from '../../shared/components/navbar/navbar.component';
import { CartFacadeService } from '../../core/cart/cart-facade.service';
import { PublicProductListItem, PublicProductsApiService, PublicProductsSort } from '../../core/services/public-products-api.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [PublicLayoutComponent, HeroSectionComponent, CategoryFilterBarComponent, ProductsSectionComponent],
  templateUrl: './home.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePageComponent implements OnInit {
  private readonly publicProductsApi = inject(PublicProductsApiService);
  private readonly cartFacade = inject(CartFacadeService);

  readonly navCategories = signal<NavCategoryLink[]>([
    { id: 'categories', label: 'Categorias ▾' },
    { id: 'offers', label: 'Ofertas' },
    { id: 'best-sellers', label: 'Mais Vendidos' },
    { id: 'market', label: 'Supermercado' },
    { id: 'tech', label: 'Tech & Games' },
    { id: 'fashion', label: 'Moda' },
    { id: 'sell', label: 'Vender ↗' }
  ]);

  readonly heroStats = signal<HeroStat[]>([
    { id: 'products', value: '12.4K', label: 'Produtos', tone: 'accent' },
    { id: 'satisfaction', value: '98.7%', label: 'Satisfação', tone: 'accent' },
    { id: 'sellers', value: '3.2K', label: 'Vendedores', tone: 'red' }
  ]);

  readonly featured = signal<HeroFeature>({
    subtitle: 'Destaque da Semana',
    title: 'Sony WH-1000XM5 Headphone',
    price: 'R$ 1.299',
    previousPrice: 'R$ 2.100',
    badge: '-38%',
    emoji: '🎧'
  });

  readonly highlights = signal<HeroFeature[]>([
    {
      subtitle: 'Mobile',
      title: 'iPhone 15 Pro',
      price: 'R$ 6.299',
      emoji: '📱'
    },
    {
      subtitle: 'Tech',
      title: 'MacBook Air M3',
      price: 'R$ 8.999',
      emoji: '💻'
    }
  ]);

  readonly categories = signal<CategoryFilterItem[]>([
    { id: 'all', label: 'Todos', icon: '⬛' },
    { id: 'tech', label: 'Tech', icon: '💻' },
    { id: 'audio', label: 'Áudio', icon: '🎧' },
    { id: 'mobile', label: 'Mobile', icon: '📱' },
    { id: 'games', label: 'Games', icon: '🎮' },
    { id: 'fashion', label: 'Moda', icon: '👟' },
    { id: 'home', label: 'Casa', icon: '🏠' },
    { id: 'sports', label: 'Esporte', icon: '⚽' }
  ]);

  readonly activeCategory = signal('all');
  readonly selectedSort = signal('Mais recentes');
  readonly loadingProducts = signal(true);
  readonly productsError = signal<string | null>(null);
  readonly products = signal<ProductCardVm[]>([]);

  constructor(
    private readonly router: Router,
    @Inject(DOCUMENT) private readonly document: Document
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  onExploreProducts(): void {
    this.document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  onStartSelling(): void {
    void this.router.navigateByUrl('/login');
  }

  onCategorySelect(categoryId: string): void {
    this.activeCategory.set(categoryId);
  }

  onSortChange(sort: string): void {
    this.selectedSort.set(sort);
    this.loadProducts();
  }

  onProductSelect(product: ProductCardVm): void {
    void this.router.navigate(['/product', String(product.id)]);
  }

  onProductAddToCart(product: ProductCardVm): void {
    this.cartFacade.addProduct(
      {
        productId: String(product.id),
        title: product.title,
        unitPrice: product.priceValue,
        emoji: product.emoji ?? '📦'
      },
      this.router.url
    );
  }

  retryProductsLoad(): void {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.loadingProducts.set(true);
    this.productsError.set(null);

    this.publicProductsApi.listProducts({ sort: this.mapSortToApi(this.selectedSort()) }).subscribe({
      next: (response) => {
        this.products.set(response.data.map((item) => this.mapPublicProductToCard(item)));
        this.loadingProducts.set(false);
      },
      error: () => {
        this.productsError.set('Não foi possível carregar os produtos no momento.');
        this.loadingProducts.set(false);
      }
    });
  }

  private mapSortToApi(sortLabel: string): PublicProductsSort {
    if (sortLabel === 'Menor Preço') {
      return 'price_asc';
    }
    if (sortLabel === 'Maior Preço') {
      return 'price_desc';
    }
    return 'newest';
  }

  private mapPublicProductToCard(item: PublicProductListItem): ProductCardVm {
    const seed = this.hashString(item.id);
    const rating = 4 + (seed % 10) / 10;
    const reviews = 120 + (seed % 1300);
    const withDiscount = seed % 2 === 0;
    const priceValue = this.parsePrice(item.price);
    const originalPrice = withDiscount ? this.formatCurrency(priceValue * 1.15) : undefined;
    const emoji = seed % 5 === 0 ? '🎧' : seed % 5 === 1 ? '📱' : seed % 5 === 2 ? '💻' : seed % 5 === 3 ? '🎮' : '📦';

    return {
      id: item.id,
      title: item.title,
      category: 'Marketplace',
      price: this.formatCurrency(priceValue),
      priceValue,
      originalPrice,
      rating: Number(rating.toFixed(1)),
      reviews,
      badge: seed % 3 === 0 ? '🔥 HOT' : seed % 3 === 1 ? '✨ NEW' : undefined,
      stockLabel: `${item.stock_quantity} em estoque`,
      emoji
    };
  }

  private parsePrice(price: string): number {
    const parsed = Number.parseFloat(price);
    return Number.isNaN(parsed) ? 0 : parsed;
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
