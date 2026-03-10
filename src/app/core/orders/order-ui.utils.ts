import { OrderActorRole, OrderAvailableActions, OrderDetail, OrderItem, OrderStatus, OrderSummary, OrderTransition } from './orders.models';

export type OrderStatusTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral';

export interface OrderStatusUi {
  label: string;
  tone: OrderStatusTone;
  pillClass: string;
}

export interface OrderCardVm {
  id: string;
  actorRole: OrderActorRole;
  title: string;
  meta: string;
  totalLabel: string;
  statusLabel: string;
  statusTone: OrderStatusTone;
  statusPillClass: string;
  splitMessage: string | null;
  ctaLabel: string;
  route: string;
  createdAtLabel: string;
}

export interface OrderDetailVm {
  id: string;
  actorRole: OrderActorRole;
  actorRoleLabel: string;
  statusLabel: string;
  statusTone: OrderStatusTone;
  statusPillClass: string;
  totalLabel: string;
  createdAtLabel: string;
  updatedAtLabel: string | null;
  groupMessage: string | null;
  items: Array<OrderItem & { unitPriceLabel: string; subtotalLabel: string }>;
  transitions: Array<OrderTransition & { label: string; actorRoleLabel: string; createdAtLabel: string; toStatusLabel: string; fromStatusLabel: string | null }>;
}

const STATUS_UI: Record<string, OrderStatusUi> = {
  paid: {
    label: 'Pago',
    tone: 'info',
    pillClass: 'border-purple/35 bg-purple/15 text-accent'
  },
  in_separation: {
    label: 'Em separacao',
    tone: 'warning',
    pillClass: 'border-amber-500/35 bg-amber-500/15 text-amber-400'
  },
  confirmed: {
    label: 'Confirmado',
    tone: 'neutral',
    pillClass: 'border-sky-400/30 bg-sky-400/10 text-sky-300'
  },
  delivered: {
    label: 'Entregue',
    tone: 'success',
    pillClass: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
  },
  contested: {
    label: 'Contestado',
    tone: 'danger',
    pillClass: 'border-red/40 bg-red/10 text-red-bright'
  },
  refunded: {
    label: 'Reembolsado',
    tone: 'danger',
    pillClass: 'border-rose-400/35 bg-rose-400/10 text-rose-200'
  },
  cancelled: {
    label: 'Cancelado',
    tone: 'danger',
    pillClass: 'border-red/40 bg-red/10 text-red-bright'
  },
  canceled: {
    label: 'Cancelado',
    tone: 'danger',
    pillClass: 'border-red/40 bg-red/10 text-red-bright'
  }
};

export function getOrderStatusUi(status: OrderStatus): OrderStatusUi {
  const normalizedStatus = normalizeOrderStatus(status);

  return (
    STATUS_UI[normalizedStatus] ?? {
      label: toTitle(normalizedStatus),
      tone: 'neutral',
      pillClass: 'border-border bg-surface text-text-secondary'
    }
  );
}

export function normalizeOrderStatus(status: OrderStatus): string {
  return status === 'canceled' ? 'cancelled' : status;
}

export function toCurrencyFromCents(value: number): string {
  return `R$ ${(value / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function formatDateTime(value?: string | null): string {
  if (!value) {
    return '--';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value));
}

export function mapOrderToCardVm(order: OrderSummary): OrderCardVm {
  const statusUi = getOrderStatusUi(order.status);
  const totalCents = getOrderTotalCents(order.items);
  const primaryItem = order.items[0];
  const extraItemsCount = Math.max(order.items.length - 1, 0);
  const title = primaryItem
    ? extraItemsCount > 0
      ? `${primaryItem.product_title} +${extraItemsCount} item(ns)`
      : primaryItem.product_title
    : `Pedido ${shortOrderId(order.id)}`;
  const createdAtLabel = formatDateTime(order.created_at);
  const routeBase = order.actor_role === 'seller' ? '/dashboard/sales' : '/dashboard/orders';

  return {
    id: order.id,
    actorRole: order.actor_role,
    title,
    meta: `Pedido #${shortOrderId(order.id)}${createdAtLabel !== '--' ? ` • ${createdAtLabel}` : ''}`,
    totalLabel: toCurrencyFromCents(totalCents),
    statusLabel: statusUi.label,
    statusTone: statusUi.tone,
    statusPillClass: statusUi.pillClass,
    splitMessage: getCheckoutSplitMessage(order.checkout_group_id, order.orders_count),
    ctaLabel: order.actor_role === 'seller' ? getSellerCtaLabel(order.available_actions, order.status) : 'Ver pedido',
    route: `${routeBase}/${order.id}`,
    createdAtLabel
  };
}

export function mapOrderToDetailVm(order: OrderDetail): OrderDetailVm {
  const statusUi = getOrderStatusUi(order.status);

  return {
    id: order.id,
    actorRole: order.actor_role,
    actorRoleLabel: order.actor_role === 'seller' ? 'Seller' : 'Buyer',
    statusLabel: statusUi.label,
    statusTone: statusUi.tone,
    statusPillClass: statusUi.pillClass,
    totalLabel: toCurrencyFromCents(getOrderTotalCents(order.items)),
    createdAtLabel: formatDateTime(order.created_at),
    updatedAtLabel: order.updated_at ? formatDateTime(order.updated_at) : null,
    groupMessage: getCheckoutSplitMessage(order.checkout_group_id, order.orders_count),
    items: order.items.map((item) => ({
      ...item,
      unitPriceLabel: toCurrencyFromCents(item.unit_price_cents),
      subtotalLabel: toCurrencyFromCents(item.line_subtotal_cents)
    })),
    transitions: [...order.transitions]
      .sort((left, right) => left.position - right.position)
      .map((transition) => ({
        ...transition,
        label: getTransitionLabel(transition.action),
        actorRoleLabel: transition.actor_role === 'seller' ? 'Seller' : 'Buyer',
        createdAtLabel: formatDateTime(transition.created_at),
        toStatusLabel: getOrderStatusUi(transition.to_status).label,
        fromStatusLabel: transition.from_status ? getOrderStatusUi(transition.from_status).label : null
      }))
  };
}

export function getCheckoutSplitMessage(checkoutGroupId?: string | null, ordersCount?: number | null): string | null {
  if (!checkoutGroupId || !ordersCount || ordersCount <= 1) {
    return null;
  }

  return `Este pedido faz parte do checkout ${shortOrderId(checkoutGroupId)} e foi dividido em ${ordersCount} pedidos.`;
}

export function getSellerAdvanceLabel(status: OrderStatus): string {
  const normalized = normalizeOrderStatus(status);

  if (normalized === 'paid') {
    return 'Avancar para em separacao';
  }

  if (normalized === 'in_separation') {
    return 'Avancar para confirmado';
  }

  return 'Avancar pedido';
}

export function getSellerCtaLabel(actions: OrderAvailableActions, status: OrderStatus): string {
  if (actions.can_approve_contest) {
    return 'Aprovar contestacao';
  }

  return actions.can_advance ? getSellerAdvanceLabel(status) : 'Ver pedido';
}

export function shortOrderId(id: string): string {
  return id.length > 8 ? id.slice(0, 8) : id;
}

function getOrderTotalCents(items: OrderItem[]): number {
  return items.reduce((acc, item) => acc + item.line_subtotal_cents, 0);
}

function getTransitionLabel(action: string): string {
  const labels: Record<string, string> = {
    checkout: 'Checkout aprovado',
    advance: 'Fluxo operacional avancou',
    cancel: 'Pedido cancelado',
    deliver: 'Entrega confirmada pelo buyer',
    contest: 'Compra contestada',
    approve_contest: 'Contestacao aprovada'
  };

  return labels[action] ?? toTitle(action);
}

function toTitle(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
