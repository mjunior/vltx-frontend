import { SlicePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { OrdersApiService } from '../../core/services/orders-api.service';
import { OrderActorRole, OrderDetail } from '../../core/orders/orders.models';
import { OrderDetailVm, getSellerAdvanceLabel, mapOrderToDetailVm } from '../../core/orders/order-ui.utils';

type OrderMutation = 'cancel' | 'deliver' | 'contest' | 'advance' | null;

@Component({
  selector: 'app-order-detail-page',
  standalone: true,
  imports: [RouterLink, SlicePipe],
  templateUrl: './order-detail.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrderDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly ordersApi = inject(OrdersApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly role = signal<OrderActorRole>((this.route.snapshot.data['role'] as OrderActorRole | undefined) ?? 'buyer');
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly mutationError = signal<string | null>(null);
  readonly busyAction = signal<OrderMutation>(null);
  readonly order = signal<OrderDetail | null>(null);
  readonly vm = computed<OrderDetailVm | null>(() => {
    const order = this.order();
    return order ? mapOrderToDetailVm(order) : null;
  });
  readonly heading = computed(() => (this.role() === 'seller' ? 'Venda' : 'Pedido'));
  readonly listRoute = computed(() => (this.role() === 'seller' ? '/dashboard/sales' : '/dashboard/orders'));
  readonly listLabel = computed(() => (this.role() === 'seller' ? 'Voltar para vendas' : 'Voltar para compras'));
  readonly advanceLabel = computed(() => {
    const currentOrder = this.order();
    return currentOrder ? getSellerAdvanceLabel(currentOrder.status) : 'Avancar pedido';
  });

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (!orderId) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.loadOrder(orderId);
  }

  onCancel(): void {
    const currentOrder = this.order();
    if (!currentOrder || !currentOrder.available_actions.can_cancel || this.busyAction()) {
      return;
    }

    this.runMutation('cancel', this.ordersApi.cancelOrder(currentOrder.id), 'Pedido cancelado com sucesso.');
  }

  onDeliver(): void {
    const currentOrder = this.order();
    if (!currentOrder || !currentOrder.available_actions.can_deliver || this.busyAction()) {
      return;
    }

    this.runMutation('deliver', this.ordersApi.deliverOrder(currentOrder.id), 'Entrega confirmada com sucesso.');
  }

  onContest(): void {
    const currentOrder = this.order();
    if (!currentOrder || !currentOrder.available_actions.can_contest || this.busyAction()) {
      return;
    }

    this.runMutation('contest', this.ordersApi.contestOrder(currentOrder.id), 'Contestacao enviada com sucesso.');
  }

  onAdvance(): void {
    const currentOrder = this.order();
    if (!currentOrder || !currentOrder.available_actions.can_advance || this.busyAction()) {
      return;
    }

    this.runMutation('advance', this.ordersApi.advanceOrder(currentOrder.id), 'Pedido avancado com sucesso.');
  }

  retryLoad(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (!orderId) {
      return;
    }

    this.loadOrder(orderId);
  }

  trackByItemId(_index: number, item: { id: string }): string {
    return item.id;
  }

  trackByTransitionId(_index: number, transition: { id: string }): string {
    return transition.id;
  }

  private loadOrder(orderId: string): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.errorMessage.set(null);
    this.mutationError.set(null);

    this.ordersApi.getOrderById(orderId).subscribe({
      next: (response) => {
        this.order.set(response.data);
        this.loading.set(false);
      },
      error: (error: { status?: number; error?: { error?: string } }) => {
        this.order.set(null);
        this.loading.set(false);

        if (error.status === 404 || error?.error?.error === 'nao encontrado') {
          this.notFound.set(true);
          return;
        }

        this.errorMessage.set('Nao foi possivel carregar os detalhes do pedido.');
      }
    });
  }

  private runMutation(
    action: Exclude<OrderMutation, null>,
    request$: Observable<{ data: OrderDetail }>,
    successMessage: string
  ): void {
    this.busyAction.set(action);
    this.mutationError.set(null);

    request$.subscribe({
      next: (response) => {
        this.order.set(response.data);
        this.busyAction.set(null);
        this.snackBar.open(successMessage, 'Fechar', {
          duration: 3200,
          verticalPosition: 'top',
          horizontalPosition: 'center'
        });
      },
      error: (error: { error?: { error?: string } }) => {
        this.mutationError.set(this.mapMutationError(action, error?.error?.error));
        this.busyAction.set(null);
      }
    });
  }

  private mapMutationError(action: Exclude<OrderMutation, null>, errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao invalida. Faca login novamente.';
    }

    if (errorCode === 'nao encontrado') {
      return 'Pedido nao encontrado ou indisponivel para este perfil.';
    }

    if (errorCode === 'payload invalido') {
      return 'A acao nao esta mais disponivel para o status atual do pedido.';
    }

    const labels: Record<Exclude<OrderMutation, null>, string> = {
      cancel: 'cancelar',
      deliver: 'confirmar a entrega de',
      contest: 'contestar',
      advance: 'avancar'
    };

    return `Nao foi possivel ${labels[action]} este pedido no momento.`;
  }
}
