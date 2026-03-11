import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminDashboardSnapshot } from '../../domain/admin-console.models';
import { formatDateTime } from '../../../core/utils/formatting.utils';

interface AdminMetric {
  label: string;
  value: string;
  detail: string;
}

interface AdminAction {
  title: string;
  description: string;
  route: string;
}

@Component({
  selector: 'app-admin-overview-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-overview.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminOverviewPageComponent implements OnInit {
  private readonly adminConsoleApi = inject(AdminConsoleApiService);

  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly dashboard = signal<AdminDashboardSnapshot | null>(null);
  readonly metrics = computed<AdminMetric[]>(() => {
    const data = this.dashboard();
    if (!data) {
      return [];
    }

    const activeRate =
      data.total_users > 0 ? Math.round((data.active_users / data.total_users) * 100) : 0;

    return [
      {
        label: 'Usuarios totais',
        value: String(data.total_users),
        detail: `${data.active_users} ativos (${activeRate}%)`,
      },
      {
        label: 'Pedidos totais',
        value: String(data.total_orders),
        detail: `${data.orders_by_status.delivered} entregues no periodo`,
      },
      {
        label: 'Contestados',
        value: String(data.orders_by_status.contested),
        detail: `${data.orders_by_status.refunded} reembolsados`,
      },
      {
        label: 'Volume bruto',
        value: this.toCurrency(data.gross_volume_cents),
        detail: `${data.window_days} dias de apuracao`,
      },
    ];
  });

  readonly windowLabel = computed(() => {
    const data = this.dashboard();
    if (!data) {
      return '--';
    }

    return `${formatDateTime(data.starts_at)} ate ${formatDateTime(data.ends_at)}`;
  });

  readonly statusMetrics = computed(() => {
    const status = this.dashboard()?.orders_by_status;
    if (!status) {
      return [];
    }

    return [
      { label: 'Pago', value: status.paid },
      { label: 'Em separacao', value: status.in_separation },
      { label: 'Confirmado', value: status.confirmed },
      { label: 'Entregue', value: status.delivered },
      { label: 'Contestado', value: status.contested },
      { label: 'Reembolsado', value: status.refunded },
      { label: 'Cancelado', value: status.canceled },
    ];
  });

  ngOnInit(): void {
    this.loadDashboard();
  }

  readonly actions: AdminAction[] = [
    {
      title: 'Fila de verificacoes',
      description: 'Abrir a consulta documental para revisar status e pendencias rapidamente.',
      route: '/admin/verifications',
    },
    {
      title: 'Painel de usuários',
      description: 'Acompanhar contas, sinais de risco e acoes administrativas em um unico fluxo.',
      route: '/admin/users',
    },
    {
      title: 'Pedidos globais',
      description: 'Entrar na visao consolidada de pedidos para diagnostico e atendimento.',
      route: '/admin/orders',
    },
  ];

  retryLoad(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.adminConsoleApi.getDashboardSnapshot().subscribe({
      next: (response) => {
        this.dashboard.set(response.data);
        this.loading.set(false);
      },
      error: (error: { error?: { error?: string } }) => {
        this.dashboard.set(null);
        this.loading.set(false);
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
      },
    });
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }

    return 'Nao foi possivel carregar os indicadores do painel.';
  }

  private toCurrency(valueInCents: number): string {
    return `R$ ${(valueInCents / 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
}
