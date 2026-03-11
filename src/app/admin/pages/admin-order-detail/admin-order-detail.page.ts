import { SlicePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminOrderDetail } from '../../domain/admin-console.models';
import { AdminOrderDetailVm, mapAdminOrderToDetailVm } from '../../domain/admin-console-ui.utils';

@Component({
  selector: 'app-admin-order-detail-page',
  standalone: true,
  imports: [RouterLink, SlicePipe],
  templateUrl: './admin-order-detail.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminOrderDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminConsoleApi = inject(AdminConsoleApiService);

  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly order = signal<AdminOrderDetail | null>(null);
  readonly vm = computed<AdminOrderDetailVm | null>(() => {
    const currentOrder = this.order();
    return currentOrder ? mapAdminOrderToDetailVm(currentOrder) : null;
  });

  ngOnInit(): void {
    this.loadOrder();
  }

  retryLoad(): void {
    this.loadOrder();
  }

  trackByItemId(_index: number, item: { id: string }): string {
    return item.id;
  }

  trackByTransitionId(_index: number, transition: { id: string }): string {
    return transition.id;
  }

  private loadOrder(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (!orderId) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.notFound.set(false);
    this.errorMessage.set(null);

    this.adminConsoleApi.getOrderById(orderId).subscribe({
      next: (response) => {
        this.order.set(response.data);
        this.loading.set(false);
      },
      error: (error: { status?: number; error?: { error?: string } }) => {
        this.order.set(null);
        this.loading.set(false);
        if (error.status === 404 || error.error?.error === 'nao encontrado') {
          this.notFound.set(true);
          return;
        }
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
      },
    });
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }

    return 'Nao foi possivel carregar o detalhe do pedido.';
  }
}
