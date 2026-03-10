import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductApiService } from '../../core/services/product-api.service';

interface DashboardMetric {
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'warning' | 'muted';
}

interface DashboardShortcut {
  label: string;
  description: string;
  route: string;
  badge: string;
  tone: 'default' | 'highlight' | 'danger';
  isSellerCta?: boolean;
}

@Component({
  selector: 'app-dashboard-home-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard-home.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardHomePageComponent implements OnInit {
  private readonly productApi = inject(ProductApiService);

  readonly hasRegisteredProducts = signal(false);

  readonly metrics: DashboardMetric[] = [
    { label: 'Vendas (mes)', value: 'R$ 8.420', delta: '+23% vs mes anterior', deltaTone: 'positive' },
    { label: 'Pedidos', value: '47', delta: '12 novos esta semana', deltaTone: 'positive' },
    { label: 'Produtos ativos', value: '18', delta: '3 com estoque baixo', deltaTone: 'warning' },
    { label: 'Avaliacao', value: '4.8', delta: 'de 312 avaliacoes', deltaTone: 'muted' }
  ];

  readonly shortcuts = computed<DashboardShortcut[]>(() => [
    {
      badge: 'CP',
      label: 'Minhas Compras',
      description: 'Historico e status dos pedidos.',
      route: '/dashboard/orders',
      tone: 'highlight'
    },
    {
      badge: 'VD',
      label: 'Vendas',
      description: 'Pedidos recebidos e fluxo operacional.',
      route: '/dashboard/sales',
      tone: 'default'
    },
    {
      badge: 'CT',
      label: 'Minha carteira',
      description: 'Saldo, saques e transacoes.',
      route: '/dashboard/wallet',
      tone: 'default'
    },
    {
      badge: 'PF',
      label: 'Editar Perfil',
      description: 'Dados pessoais e configuracoes.',
      route: '/dashboard/profile',
      tone: 'default'
    },
    {
      badge: 'PD',
      label: this.hasRegisteredProducts() ? 'Meus Produtos' : 'COMECE A VENDER',
      description: this.hasRegisteredProducts()
        ? 'Gerencie seu estoque e listagens.'
        : 'Tornar-vendedor, cadastre seu primeiro produto.',
      route: '/dashboard/products',
      tone: this.hasRegisteredProducts() ? 'default' : 'highlight',
      isSellerCta: !this.hasRegisteredProducts()
    }
  ]);

  ngOnInit(): void {
    this.productApi.listProducts().subscribe({
      next: (response) => {
        this.hasRegisteredProducts.set(response.data.length > 0);
      },
      error: () => {
        this.hasRegisteredProducts.set(false);
      }
    });
  }
}
