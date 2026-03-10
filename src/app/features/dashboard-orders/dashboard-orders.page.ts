import { SlicePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrdersApiService } from '../../core/services/orders-api.service';
import { OrderActorRole } from '../../core/orders/orders.models';
import { OrderCardVm, mapOrderToCardVm } from '../../core/orders/order-ui.utils';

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

  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly orders = signal<OrderCardVm[]>([]);
  readonly role = signal<OrderActorRole>((this.route.snapshot.data['role'] as OrderActorRole | undefined) ?? 'buyer');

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

  ngOnInit(): void {
    this.loadOrders();
  }

  retryLoad(): void {
    this.loadOrders();
  }

  trackById(_index: number, item: OrderCardVm): string {
    return item.id;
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

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao invalida. Faca login novamente.';
    }

    return this.role() === 'seller'
      ? 'Nao foi possivel carregar suas vendas no momento.'
      : 'Nao foi possivel carregar suas compras no momento.';
  }
}
