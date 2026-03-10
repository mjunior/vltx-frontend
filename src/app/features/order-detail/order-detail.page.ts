import { SlicePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { OrdersApiService } from '../../core/services/orders-api.service';
import { OrderActorRole, OrderDetail, OrderItemRatingResponse } from '../../core/orders/orders.models';
import { OrderDetailVm, getSellerAdvanceLabel, mapOrderToDetailVm } from '../../core/orders/order-ui.utils';
import {
  SellerFinanceApiService,
  SellerFinanceSnapshot
} from '../../core/services/seller-finance-api.service';

type OrderMutation = 'cancel' | 'deliver' | 'contest' | 'advance' | 'approve_contest' | null;
type FinanceCardKind = 'pending' | 'credited' | 'mixed';

interface RatingDraft {
  score: number;
  comment: string;
}

interface RatingUiState {
  submitting: boolean;
  submitted: boolean;
  error: string | null;
  productRatingId: string | null;
  sellerRatingId: string | null;
}

@Component({
  selector: 'app-order-detail-page',
  standalone: true,
  imports: [RouterLink, SlicePipe, FormsModule],
  templateUrl: './order-detail.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrderDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly ordersApi = inject(OrdersApiService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly sellerFinanceApi = inject(SellerFinanceApiService);

  readonly role = signal<OrderActorRole>((this.route.snapshot.data['role'] as OrderActorRole | undefined) ?? 'buyer');
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly mutationError = signal<string | null>(null);
  readonly busyAction = signal<OrderMutation>(null);
  readonly order = signal<OrderDetail | null>(null);
  readonly sellerFinance = signal<SellerFinanceSnapshot | null>(null);
  readonly sellerFinanceError = signal<string | null>(null);
  readonly ratingDrafts = signal<Record<string, RatingDraft>>({});
  readonly ratingStates = signal<Record<string, RatingUiState>>({});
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
  readonly financeContext = computed(() => {
    if (this.role() !== 'seller') {
      return null;
    }

    const orderId = this.order()?.id;
    const finance = this.sellerFinance();
    if (!orderId || !finance) {
      return null;
    }

    const pending = finance.pending_receivables.find((item) => item.order_id === orderId) ?? null;
    const credited = finance.transaction_history.find((item) => item.order_id === orderId) ?? null;

    if (!pending && !credited) {
      return null;
    }

    const kind: FinanceCardKind = pending && credited ? 'mixed' : pending ? 'pending' : 'credited';

    return {
      kind,
      pending,
      credited
    };
  });

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (!orderId) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.loadOrder(orderId);
    if (this.role() === 'seller') {
      this.loadSellerFinance();
    }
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

  onApproveContest(): void {
    const currentOrder = this.order();
    if (!currentOrder || !currentOrder.available_actions.can_approve_contest || this.busyAction()) {
      return;
    }

    this.runMutation(
      'approve_contest',
      this.ordersApi.approveContest(currentOrder.id),
      'Contestacao aprovada e pedido reembolsado com sucesso.'
    );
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

  ratingDraft(itemId: string): RatingDraft {
    return this.ratingDrafts()[itemId] ?? { score: 5, comment: '' };
  }

  ratingState(itemId: string): RatingUiState {
    return (
      this.ratingStates()[itemId] ?? {
        submitting: false,
        submitted: false,
        error: null,
        productRatingId: null,
        sellerRatingId: null
      }
    );
  }

  updateRatingScore(itemId: string, score: number): void {
    this.ratingDrafts.update((current) => ({
      ...current,
      [itemId]: {
        ...this.ratingDraft(itemId),
        score
      }
    }));
  }

  updateRatingComment(itemId: string, comment: string): void {
    this.ratingDrafts.update((current) => ({
      ...current,
      [itemId]: {
        ...this.ratingDraft(itemId),
        comment
      }
    }));
  }

  submitRating(itemId: string): void {
    const currentOrder = this.order();
    const item = currentOrder?.items.find((entry) => entry.id === itemId);
    const state = this.ratingState(itemId);
    const draft = this.ratingDraft(itemId);

    if (!currentOrder || !item || !item.available_actions.can_rate || state.submitted || state.submitting) {
      return;
    }

    const trimmedComment = draft.comment.trim();
    if (!trimmedComment) {
      this.patchRatingState(itemId, {
        error: 'Escreva um comentario antes de enviar a avaliacao.'
      });
      return;
    }

    this.patchRatingState(itemId, {
      submitting: true,
      error: null
    });

    this.ordersApi
      .rateOrderItem(currentOrder.id, itemId, {
        rating: {
          score: draft.score,
          comment: trimmedComment
        }
      })
      .subscribe({
        next: (response) => {
          this.patchRatingState(itemId, {
            submitting: false,
            submitted: true,
            error: null,
            productRatingId: response.data.product_rating_id,
            sellerRatingId: response.data.seller_rating_id
          });
          this.snackBar.open('Avaliacao enviada com sucesso.', 'Fechar', {
            duration: 3200,
            verticalPosition: 'top',
            horizontalPosition: 'center'
          });
        },
        error: (error: { error?: { error?: string } }) => {
          this.patchRatingState(itemId, {
            submitting: false,
            error: this.mapRatingError(error?.error?.error)
          });
        }
      });
  }

  financeCardTitle(): string {
    const context = this.financeContext();
    if (!context) {
      return 'Financeiro do pedido';
    }

    if (context.kind === 'mixed') {
      return 'Recebivel e credito';
    }

    return context.kind === 'pending' ? 'Recebivel pendente' : 'Credito liberado';
  }

  financeCardDescription(): string {
    const context = this.financeContext();
    if (!context) {
      return 'Sem informacoes financeiras para este pedido.';
    }

    if (context.kind === 'pending') {
      return 'Valor aguardando confirmacao de entrega para entrar na wallet do seller.';
    }

    if (context.kind === 'credited') {
      return 'Valor que ja foi creditado como saldo real para o seller.';
    }

    return 'Este pedido ja teve movimento financeiro registrado e ainda pode ter saldo pendente associado.';
  }

  formatCurrencyFromCents(cents: number): string {
    return `R$ ${(cents / 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  financeStatusLabel(status: string): string {
    return status === 'pending' ? 'Pendente' : this.toTitle(status);
  }

  financeOrderStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      paid: 'Pago',
      in_separation: 'Em separacao',
      confirmed: 'Confirmado',
      delivered: 'Entregue',
      contested: 'Contestado',
      refunded: 'Reembolsado',
      cancelled: 'Cancelado',
      canceled: 'Cancelado'
    };

    return labels[status] ?? this.toTitle(status);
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

  private loadSellerFinance(): void {
    this.sellerFinanceError.set(null);

    this.sellerFinanceApi.getFinance().subscribe({
      next: (response) => {
        this.sellerFinance.set(response.data);
      },
      error: (error: { error?: { error?: string } }) => {
        this.sellerFinance.set(null);
        this.sellerFinanceError.set(this.mapSellerFinanceError(error?.error?.error));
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

    if (errorCode === 'saldo insuficiente' && action === 'approve_contest') {
      return 'Saldo insuficiente para concluir o estorno. O seller precisa recompor a wallet antes de aprovar a contestacao.';
    }

    if (errorCode === 'payload invalido') {
      return action === 'approve_contest'
        ? 'Este pedido nao esta mais elegivel para aprovacao da contestacao.'
        : 'A acao nao esta mais disponivel para o status atual do pedido.';
    }

    const labels: Record<Exclude<OrderMutation, null>, string> = {
      cancel: 'cancelar',
      deliver: 'confirmar a entrega de',
      contest: 'contestar',
      advance: 'avancar',
      approve_contest: 'aprovar a contestacao de'
    };

    return `Nao foi possivel ${labels[action]} este pedido no momento.`;
  }

  private mapRatingError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao invalida. Faca login novamente.';
    }

    if (errorCode === 'payload invalido') {
      return 'Este item nao pode mais ser avaliado ou os dados enviados sao invalidos.';
    }

    if (errorCode === 'nao encontrado') {
      return 'Item de pedido nao encontrado para avaliacao.';
    }

    return 'Nao foi possivel enviar a avaliacao deste item.';
  }

  private mapSellerFinanceError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao invalida. Faca login novamente.';
    }

    return 'Nao foi possivel carregar o contexto financeiro deste pedido.';
  }

  private patchRatingState(itemId: string, patch: Partial<RatingUiState>): void {
    this.ratingStates.update((current) => ({
      ...current,
      [itemId]: {
        ...this.ratingState(itemId),
        ...patch
      }
    }));
  }

  private toTitle(value: string): string {
    return value
      .replace(/[_-]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
}
