import {
  AdminOrderDetail,
  AdminOrderItem,
  AdminOrderStatus,
  AdminOrderSummary,
  AdminOrderTransition,
  AdminProductSummary,
  AdminUserSummary,
} from './admin-console.models';
import { formatCurrencyFromCents, formatDateTime } from '../../core/utils/formatting.utils';

export type AdminStatusTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral';

export interface AdminOrderStatusUi {
  label: string;
  tone: AdminStatusTone;
  pillClass: string;
}

export interface AdminOrderCardVm {
  id: string;
  statusLabel: string;
  statusPillClass: string;
  actorRoleLabel: string;
  itemsCountLabel: string;
  createdAtLabel: string;
  route: string;
}

export interface AdminOrderDetailVm {
  id: string;
  buyerId: string;
  sellerId: string;
  actorRoleLabel: string;
  statusLabel: string;
  statusPillClass: string;
  createdAtLabel: string;
  updatedAtLabel: string | null;
  totalLabel: string;
  items: Array<AdminOrderItem & { unitPriceLabel: string; subtotalLabel: string }>;
  transitions: Array<
    AdminOrderTransition & {
      label: string;
      actorRoleLabel: string;
      createdAtLabel: string;
      toStatusLabel: string;
      fromStatusLabel: string | null;
    }
  >;
}

export interface AdminUserCardVm {
  id: string;
  email: string;
  activeLabel: string;
  activeClass: string;
  verificationLabel: string;
  verificationClass: string;
  createdAtLabel: string;
  updatedAtLabel: string;
  route: string;
}

export interface AdminProductCardVm {
  id: string;
  title: string;
  sellerMeta: string;
  priceLabel: string;
  stockLabel: string;
  stateLabel: string;
  stateClass: string;
  deletedAtLabel: string | null;
  route: string;
}

const ORDER_STATUS_UI: Record<string, AdminOrderStatusUi> = {
  paid: {
    label: 'Pago',
    tone: 'info',
    pillClass: 'border-cyan-300/35 bg-cyan-300/10 text-cyan-100',
  },
  in_separation: {
    label: 'Em separacao',
    tone: 'warning',
    pillClass: 'border-amber-300/35 bg-amber-300/10 text-amber-100',
  },
  confirmed: {
    label: 'Confirmado',
    tone: 'neutral',
    pillClass: 'border-sky-300/35 bg-sky-300/10 text-sky-100',
  },
  delivered: {
    label: 'Entregue',
    tone: 'success',
    pillClass: 'border-emerald-300/35 bg-emerald-300/10 text-emerald-100',
  },
  contested: {
    label: 'Contestado',
    tone: 'danger',
    pillClass: 'border-rose-300/35 bg-rose-300/10 text-rose-100',
  },
  refunded: {
    label: 'Reembolsado',
    tone: 'danger',
    pillClass: 'border-rose-300/35 bg-rose-300/10 text-rose-100',
  },
  cancelled: {
    label: 'Cancelado',
    tone: 'danger',
    pillClass: 'border-rose-300/35 bg-rose-300/10 text-rose-100',
  },
  canceled: {
    label: 'Cancelado',
    tone: 'danger',
    pillClass: 'border-rose-300/35 bg-rose-300/10 text-rose-100',
  },
};

export function mapAdminUserToCardVm(user: AdminUserSummary): AdminUserCardVm {
  return {
    id: user.id,
    email: user.email,
    activeLabel: user.active ? 'Ativo' : 'Inativo',
    activeClass: user.active
      ? 'border-emerald-300/35 bg-emerald-300/10 text-emerald-100'
      : 'border-rose-300/35 bg-rose-300/10 text-rose-100',
    verificationLabel: user.verification_status === 'verified' ? 'Verified' : 'Unverified',
    verificationClass:
      user.verification_status === 'verified'
        ? 'border-cyan-300/35 bg-cyan-300/10 text-cyan-100'
        : 'border-amber-300/35 bg-amber-300/10 text-amber-100',
    createdAtLabel: formatDateTime(user.created_at),
    updatedAtLabel: formatDateTime(user.updated_at),
    route: `/admin/users/${user.id}`,
  };
}

export function mapAdminProductToCardVm(product: AdminProductSummary): AdminProductCardVm {
  const isRemoved = Boolean(product.deleted_at);

  return {
    id: product.id,
    title: product.title,
    sellerMeta: product.seller_id ? `Seller ${product.seller_id}` : 'Seller nao informado',
    priceLabel: `R$ ${Number.parseFloat(product.price || '0').toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`,
    stockLabel: `${product.stock_quantity} un`,
    stateLabel: isRemoved ? 'Removido globalmente' : product.active ? 'Ativo' : 'Inativo',
    stateClass: isRemoved
      ? 'border-rose-300/35 bg-rose-300/10 text-rose-100'
      : product.active
        ? 'border-emerald-300/35 bg-emerald-300/10 text-emerald-100'
        : 'border-amber-300/35 bg-amber-300/10 text-amber-100',
    deletedAtLabel: product.deleted_at ? formatDateTime(product.deleted_at) : null,
    route: `/admin/products/${product.id}`,
  };
}

export function getAdminOrderStatusUi(status: AdminOrderStatus): AdminOrderStatusUi {
  return (
    ORDER_STATUS_UI[status] ?? {
      label: toTitle(status),
      tone: 'neutral',
      pillClass: 'border-white/15 bg-white/[0.04] text-slate-200',
    }
  );
}

export function mapAdminOrderToCardVm(order: AdminOrderSummary): AdminOrderCardVm {
  const statusUi = getAdminOrderStatusUi(order.status);
  const itemsCount = order.items?.length ?? 0;

  return {
    id: order.id,
    statusLabel: statusUi.label,
    statusPillClass: statusUi.pillClass,
    actorRoleLabel: order.actor_role === 'admin' ? 'Admin' : toTitle(order.actor_role),
    itemsCountLabel: `${itemsCount} item(ns)`,
    createdAtLabel: formatDateTime(order.created_at),
    route: `/admin/orders/${order.id}`,
  };
}

export function mapAdminOrderToDetailVm(order: AdminOrderDetail): AdminOrderDetailVm {
  const statusUi = getAdminOrderStatusUi(order.status);

  return {
    id: order.id,
    buyerId: order.buyer_id,
    sellerId: order.seller_id,
    actorRoleLabel: order.actor_role === 'admin' ? 'Admin' : toTitle(order.actor_role),
    statusLabel: statusUi.label,
    statusPillClass: statusUi.pillClass,
    createdAtLabel: formatDateTime(order.created_at),
    updatedAtLabel: order.updated_at ? formatDateTime(order.updated_at) : null,
    totalLabel: formatCurrencyFromCents(
      order.items.reduce((acc, item) => acc + item.line_subtotal_cents, 0),
    ),
    items: order.items.map((item) => ({
      ...item,
      unitPriceLabel: formatCurrencyFromCents(item.unit_price_cents),
      subtotalLabel: formatCurrencyFromCents(item.line_subtotal_cents),
    })),
    transitions: [...order.transitions]
      .sort((left, right) => left.position - right.position)
      .map((transition) => ({
        ...transition,
        label: getTransitionLabel(transition.action),
        actorRoleLabel: toTitle(transition.actor_role),
        createdAtLabel: formatDateTime(transition.created_at),
        toStatusLabel: getAdminOrderStatusUi(transition.to_status).label,
        fromStatusLabel: transition.from_status
          ? getAdminOrderStatusUi(transition.from_status).label
          : null,
      })),
  };
}

function getTransitionLabel(action: string): string {
  const labels: Record<string, string> = {
    checkout: 'Checkout aprovado',
    advance: 'Fluxo operacional avancou',
    cancel: 'Pedido cancelado',
    deliver: 'Entrega confirmada',
    contest: 'Compra contestada',
    approve_contest: 'Contestacao aprovada',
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
