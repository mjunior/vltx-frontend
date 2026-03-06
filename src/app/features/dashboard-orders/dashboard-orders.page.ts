import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProductHorCardComponent, ProductHorCardStatusTone } from '../../shared/components/product-hor-card/product-hor-card.component';

interface OrderMockItem {
  id: string;
  icon: string;
  title: string;
  meta: string;
  price: string;
  statusLabel: string;
  statusTone: ProductHorCardStatusTone;
}

@Component({
  selector: 'app-dashboard-orders-page',
  standalone: true,
  imports: [ProductHorCardComponent],
  templateUrl: './dashboard-orders.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardOrdersPageComponent {
  readonly orders: OrderMockItem[] = [
    {
      id: 'VLT-00421',
      icon: '🎧',
      title: 'Sony WH-1000XM5 Headphone',
      meta: 'PEDIDO #VLT-00421 • 28/02/2026',
      price: 'R$ 1.299',
      statusLabel: 'ENTREGUE',
      statusTone: 'success'
    },
    {
      id: 'VLT-00398',
      icon: '📱',
      title: 'iPhone 15 Pro 256GB Titânio',
      meta: 'PEDIDO #VLT-00398 • 15/02/2026',
      price: 'R$ 6.299',
      statusLabel: 'EM TRANSITO',
      statusTone: 'warning'
    },
    {
      id: 'VLT-00371',
      icon: '💻',
      title: 'MacBook Air M3 15" 16GB',
      meta: 'PEDIDO #VLT-00371 • 02/02/2026',
      price: 'R$ 8.999',
      statusLabel: 'PROCESSANDO',
      statusTone: 'info'
    },
    {
      id: 'VLT-00488',
      icon: '⌚',
      title: 'Apple Watch Series 9 GPS',
      meta: 'PEDIDO #VLT-00488 • 04/03/2026',
      price: 'R$ 2.799',
      statusLabel: 'PAGAMENTO PENDENTE',
      statusTone: 'danger'
    },
    {
      id: 'VLT-00502',
      icon: '🎮',
      title: 'PlayStation 5 Slim 1TB',
      meta: 'PEDIDO #VLT-00502 • 05/03/2026',
      price: 'R$ 3.899',
      statusLabel: 'CONFIRMADO',
      statusTone: 'neutral'
    }
  ];

  trackById(_index: number, item: OrderMockItem): string {
    return item.id;
  }
}
