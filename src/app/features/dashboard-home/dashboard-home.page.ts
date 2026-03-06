import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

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
}

@Component({
  selector: 'app-dashboard-home-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard-home.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardHomePageComponent {
  readonly metrics: DashboardMetric[] = [
    { label: 'Vendas (mes)', value: 'R$ 8.420', delta: '+23% vs mes anterior', deltaTone: 'positive' },
    { label: 'Pedidos', value: '47', delta: '12 novos esta semana', deltaTone: 'positive' },
    { label: 'Produtos ativos', value: '18', delta: '3 com estoque baixo', deltaTone: 'warning' },
    { label: 'Avaliacao', value: '4.8', delta: 'de 312 avaliacoes', deltaTone: 'muted' }
  ];

  readonly shortcuts: DashboardShortcut[] = [
    {
      badge: 'PR',
      label: 'Meus Produtos',
      description: 'Gerencie seu estoque e listagens.',
      route: '/dashboard/products',
      tone: 'default'
    },
    {
      badge: 'CP',
      label: 'Minhas Compras',
      description: 'Historico e status dos pedidos.',
      route: '/dashboard/orders',
      tone: 'highlight'
    },
    {
      badge: 'WL',
      label: 'Carteira',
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
      badge: 'RL',
      label: 'Relatorios',
      description: 'Metricas detalhadas de vendas.',
      route: '/dashboard/reports',
      tone: 'danger'
    },
    {
      badge: 'CF',
      label: 'Configuracoes',
      description: 'Notificacoes e preferencias.',
      route: '/dashboard/settings',
      tone: 'default'
    }
  ];
}
