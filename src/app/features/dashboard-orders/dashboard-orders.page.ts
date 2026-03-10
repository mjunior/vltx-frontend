import { SlicePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrdersApiService } from '../../core/services/orders-api.service';
import { OrderActorRole } from '../../core/orders/orders.models';
import { OrderCardVm, mapOrderToCardVm } from '../../core/orders/order-ui.utils';
import {
  PendingReceivable,
  SellerCreditTransaction,
  SellerFinanceApiService,
  SellerFinanceSnapshot
} from '../../core/services/seller-finance-api.service';

type FinanceViewState = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-dashboard-orders-page',
  standalone: true,
  imports: [RouterLink, SlicePipe],
  templateUrl: './dashboard-orders.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardOrdersPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly ordersApi = inject(OrdersApiService);
  private readonly sellerFinanceApi = inject(SellerFinanceApiService);

  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly orders = signal<OrderCardVm[]>([]);
  readonly role = signal<OrderActorRole>((this.route.snapshot.data['role'] as OrderActorRole | undefined) ?? 'buyer');
  readonly financeState = signal<FinanceViewState>('idle');
  readonly financeErrorMessage = signal<string | null>(null);
  readonly finance = signal<SellerFinanceSnapshot | null>(null);

  readonly heading = computed(() => (this.role() === 'seller' ? 'Vendas' : 'Minhas Compras'));
  readonly eyebrow = computed(() => (this.role() === 'seller' ? 'Seller' : 'Buyer'));
  readonly description = computed(() =>
    this.role() === 'seller'
      ? 'Acompanhe pedidos recebidos e avance o fluxo operacional sem inferir papel manualmente.'
      : 'Veja o status atual dos seus pedidos e entenda quando um checkout foi dividido em multiplas ordens.'
  );
  readonly emptyMessage = computed(() =>
    this.role() === 'seller'
      ? 'Nenhuma venda encontrada para este perfil.'
      : 'Nenhuma compra encontrada para este usuario.'
  );
  readonly hasSplitOrders = computed(() => this.orders().some((order) => order.splitMessage !== null));
  readonly pendingReceivables = computed<PendingReceivable[]>(() => this.finance()?.pending_receivables ?? []);
  readonly creditedHistory = computed<SellerCreditTransaction[]>(() => this.finance()?.transaction_history ?? []);
  readonly pendingTotalLabel = computed(() => this.formatCurrencyFromCents(this.finance()?.pending_total_cents ?? 0));
  readonly creditedTotalLabel = computed(() => this.formatCurrencyFromCents(this.finance()?.credited_total_cents ?? 0));

  ngOnInit(): void {
    this.loadOrders();
    if (this.role() === 'seller') {
      this.loadFinance();
    }
  }

  retryLoad(): void {
    this.loadOrders();
  }

  retryFinanceLoad(): void {
    this.loadFinance();
  }

  trackById(_index: number, item: OrderCardVm): string {
    return item.id;
  }

  trackByOrderId(_index: number, item: { order_id: string }): string {
    return item.order_id;
  }

  formatCurrencyFromCents(cents: number): string {
    return `R$ ${(cents / 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  sellerFinanceStatusLabel(status: string): string {
    return status === 'pending' ? 'Pendente' : this.toTitle(status);
  }

  orderStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      paid: 'Pago',
      in_separation: 'Em separacao',
      confirmed: 'Confirmado',
      delivered: 'Entregue',
      contested: 'Contestado',
      cancelled: 'Cancelado',
      canceled: 'Cancelado'
    };

    return labels[status] ?? this.toTitle(status);
  }

  transactionTypeLabel(type: string): string {
    return type === 'credit' ? 'Credito liberado' : this.toTitle(type);
  }

  private loadOrders(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.ordersApi.listOrders().subscribe({
      next: (response) => {
        const filteredOrders = response.data
          .filter((order) => order.actor_role === this.role())
          .map((order) => mapOrderToCardVm(order));

        this.orders.set(filteredOrders);
        this.loading.set(false);
      },
      error: (error: { error?: { error?: string } }) => {
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
        this.orders.set([]);
        this.loading.set(false);
      }
    });
  }

  private loadFinance(): void {
    this.financeState.set('loading');
    this.financeErrorMessage.set(null);

    this.sellerFinanceApi.getFinance().subscribe({
      next: (response) => {
        this.finance.set(response.data);
        this.financeState.set('success');
      },
      error: (error: { error?: { error?: string } }) => {
        this.finance.set(null);
        this.financeState.set('error');
        this.financeErrorMessage.set(this.mapFinanceLoadError(error?.error?.error));
      }
    });
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao invalida. Faca login novamente.';
    }

    return this.role() === 'seller'
      ? 'Nao foi possivel carregar suas vendas no momento.'
      : 'Nao foi possivel carregar suas compras no momento.';
  }

  private mapFinanceLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao invalida. Faca login novamente.';
    }

    return 'Nao foi possivel carregar o financeiro seller no momento.';
  }

  private toTitle(value: string): string {
    return value
      .replace(/[_-]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
}
