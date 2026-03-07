import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsButtonComponent } from '../../shared/components/ds-button/ds-button.component';
import { DsCardComponent } from '../../shared/components/ds-card/ds-card.component';
import {
  DsProductCardComponent,
  ProductCardVm
} from '../../shared/components/ds-product-card/ds-product-card.component';

interface FeatureCard {
  id: number;
  eyebrow: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-design-system-page',
  standalone: true,
  imports: [DsButtonComponent, DsCardComponent, DsProductCardComponent],
  templateUrl: './design-system.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DesignSystemPageComponent {
  readonly featureCards = signal<FeatureCard[]>([
    {
      id: 1,
      eyebrow: 'Componente',
      title: 'Card Base',
      description: 'Container reutilizável para conteúdos institucionais e blocos informativos.'
    },
    {
      id: 2,
      eyebrow: 'Componente',
      title: 'Botão Primário',
      description: 'CTA com gradiente roxo/vermelho inspirado no template original.'
    },
    {
      id: 3,
      eyebrow: 'Componente',
      title: 'Product Card',
      description: 'Card de produto com preço, avaliação e badge promocional.'
    }
  ]);

  readonly products = signal<ProductCardVm[]>([
    {
      id: 101,
      title: 'Headset Quantum Pro Wireless RGB 7.1',
      category: 'Tech & Games',
      price: 'R$ 899,90',
      priceValue: 899.9,
      originalPrice: 'R$ 1.199,90',
      rating: 4.8,
      reviews: 231,
      badge: 'Flash Sale'
    },
    {
      id: 102,
      title: 'Jaqueta Urban Shadow Premium Fit',
      category: 'Moda',
      price: 'R$ 349,90',
      priceValue: 349.9,
      rating: 4.6,
      reviews: 89
    },
    {
      id: 103,
      title: 'Kit Gamer Mecânico + Mouse 16K DPI',
      category: 'Mais Vendidos',
      price: 'R$ 579,90',
      priceValue: 579.9,
      originalPrice: 'R$ 749,90',
      rating: 4.9,
      reviews: 412,
      badge: 'Top'
    }
  ]);

  trackFeatureCard(_: number, card: FeatureCard): number {
    return card.id;
  }

  trackProduct(_: number, product: ProductCardVm): string | number {
    return product.id;
  }
}
