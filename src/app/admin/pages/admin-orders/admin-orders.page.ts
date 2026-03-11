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
import { AdminOrderCardVm, mapAdminOrderToCardVm } from '../../domain/admin-console-ui.utils';

@Component({
  selector: 'app-admin-orders-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-orders.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminOrdersPageComponent implements OnInit {
  private readonly adminConsoleApi = inject(AdminConsoleApiService);

  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly orders = signal<AdminOrderCardVm[]>([]);

  readonly deliveredCount = computed(
    () => this.orders().filter((order) => order.statusLabel === 'Entregue').length,
  );

  ngOnInit(): void {
    this.loadOrders();
  }

  retryLoad(): void {
    this.loadOrders();
  }

  trackById(_index: number, item: AdminOrderCardVm): string {
    return item.id;
  }

  private loadOrders(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.adminConsoleApi.listOrders().subscribe({
      next: (response) => {
        this.orders.set(response.data.orders.map((order) => mapAdminOrderToCardVm(order)));
        this.loading.set(false);
      },
      error: (error: { error?: { error?: string } }) => {
        this.orders.set([]);
        this.loading.set(false);
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
      },
    });
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }

    return 'Nao foi possivel carregar os pedidos da plataforma.';
  }
}
