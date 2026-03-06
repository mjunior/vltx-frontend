import { ChangeDetectionStrategy, Component, Inject, signal } from '@angular/core';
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

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [PublicLayoutComponent, HeroSectionComponent, CategoryFilterBarComponent, ProductsSectionComponent],
  templateUrl: './home.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePageComponent {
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
  readonly selectedSort = signal('Relevância');

  readonly products = signal<ProductCardVm[]>([
    {
      id: 1,
      title: 'Sony WH-1000XM5 Headphone Bluetooth',
      category: 'Áudio',
      price: 'R$ 1.299',
      originalPrice: 'R$ 2.100',
      rating: 4.8,
      reviews: 842,
      badge: '🔥 HOT',
      stockLabel: '12 em estoque'
    },
    {
      id: 2,
      title: 'iPhone 15 Pro 256GB Titânio Natural',
      category: 'Mobile',
      price: 'R$ 6.299',
      originalPrice: 'R$ 7.999',
      rating: 4.9,
      reviews: 2341,
      badge: '✨ NEW',
      stockLabel: '5 em estoque'
    },
    {
      id: 3,
      title: 'MacBook Air M3 15" 16GB 512GB',
      category: 'Tech',
      price: 'R$ 8.999',
      originalPrice: 'R$ 10.999',
      rating: 4.7,
      reviews: 567,
      badge: '✨ NEW',
      stockLabel: '8 em estoque'
    },
    {
      id: 4,
      title: 'PlayStation 5 Slim Digital Edition',
      category: 'Games',
      price: 'R$ 3.799',
      originalPrice: 'R$ 4.499',
      rating: 4.8,
      reviews: 1205,
      badge: '🔥 HOT',
      stockLabel: '3 em estoque'
    },
    {
      id: 5,
      title: 'Nike Air Jordan 1 Retro High OG',
      category: 'Moda',
      price: 'R$ 1.199',
      originalPrice: 'R$ 1.499',
      rating: 4.6,
      reviews: 389,
      stockLabel: '20 em estoque'
    }
  ]);

  constructor(
    private readonly router: Router,
    @Inject(DOCUMENT) private readonly document: Document
  ) {}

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
  }
}
