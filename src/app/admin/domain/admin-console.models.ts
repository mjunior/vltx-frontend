export type AdminVerificationStatus = 'unverified' | 'verified' | string;

export interface AdminUserSummary {
  id: string;
  email: string;
  active: boolean;
  verification_status: AdminVerificationStatus;
  created_at: string;
  updated_at: string;
}

export interface AdminUserProfile {
  name: string | null;
  address: string | null;
}

export interface AdminUserWallet {
  id: string;
  current_balance_cents: number;
  updated_at: string;
}

export interface AdminUserDetail extends AdminUserSummary {
  profile?: AdminUserProfile | null;
  wallet?: AdminUserWallet | null;
}

export interface AdminUserUpdatePayload {
  email?: string;
  active?: boolean;
  verification_status?: AdminVerificationStatus;
  name?: string | null;
  address?: string | null;
}

export interface AdminUserListResponse {
  data: {
    users: AdminUserSummary[];
  };
}

export interface AdminUserDetailResponse {
  data: AdminUserDetail;
}

export interface AdminUserActivationResponse {
  data: {
    id: string;
    active: boolean;
  };
}

export interface AdminBalanceAdjustmentPayload {
  transaction_type: 'credit' | 'debit';
  amount_cents: number;
  reason: string;
}

export interface AdminAdjustmentTransaction {
  id: string;
  transaction_type: 'credit' | 'debit' | string;
  amount_cents: number;
  balance_after_cents: number;
  reference_type: string;
  reference_id: string;
  metadata: {
    source?: string;
    reason?: string;
    note?: string;
    [key: string]: unknown;
  } | null;
  created_at: string;
}

export interface AdminBalanceAdjustmentResponse {
  data: {
    user_id: string;
    current_balance_cents: number;
    transaction: AdminAdjustmentTransaction;
  };
}

export interface AdminDashboardOrdersByStatus {
  paid: number;
  in_separation: number;
  confirmed: number;
  delivered: number;
  contested: number;
  refunded: number;
  canceled: number;
}

export interface AdminDashboardSnapshot {
  window_days: number;
  starts_at: string;
  ends_at: string;
  total_users: number;
  active_users: number;
  total_orders: number;
  orders_by_status: AdminDashboardOrdersByStatus;
  gross_volume_cents: number;
}

export interface AdminDashboardResponse {
  data: AdminDashboardSnapshot;
}

export type AdminOrderActorRole = 'admin' | string;
export type AdminOrderStatus =
  | 'paid'
  | 'in_separation'
  | 'confirmed'
  | 'delivered'
  | 'contested'
  | 'refunded'
  | 'cancelled'
  | 'canceled'
  | string;

export interface AdminOrderAvailableActions {
  can_advance: boolean;
  can_approve_contest: boolean;
  can_cancel: boolean;
  can_refund: boolean;
  can_deliver: boolean;
  can_contest: boolean;
  can_rate: boolean;
}

export interface AdminOrderItemAvailableActions {
  can_rate: boolean;
}

export interface AdminOrderItem {
  id: string;
  product_id: string;
  product_title: string;
  quantity: number;
  unit_price_cents: number;
  line_subtotal_cents: number;
  available_actions: AdminOrderItemAvailableActions;
}

export interface AdminOrderTransition {
  id: string;
  from_status: AdminOrderStatus | null;
  to_status: AdminOrderStatus;
  action: string;
  actor_id: string;
  actor_role: string;
  position: number;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface AdminOrderSummary {
  id: string;
  status: AdminOrderStatus;
  actor_role: AdminOrderActorRole;
  available_actions: AdminOrderAvailableActions;
  items?: AdminOrderItem[];
  created_at?: string | null;
  updated_at?: string | null;
}

export interface AdminOrderDetail extends AdminOrderSummary {
  buyer_id: string;
  seller_id: string;
  items: AdminOrderItem[];
  transitions: AdminOrderTransition[];
}

export interface AdminOrdersListResponse {
  data: {
    orders: AdminOrderSummary[];
  };
}

export interface AdminOrderDetailResponse {
  data: AdminOrderDetail;
}

export interface AdminProductSummary {
  id: string;
  title: string;
  description: string;
  price: string;
  stock_quantity: number;
  active: boolean;
  deleted_at: string | null;
  seller_id?: string | null;
}

export interface AdminProductDetail extends AdminProductSummary {
  created_at: string;
  updated_at: string;
}

export interface AdminProductsListResponse {
  data: {
    products: AdminProductSummary[];
  };
}

export interface AdminProductSoftDeleteResponse {
  data: {
    id: string;
    deleted_at: string;
  };
}

export interface AdminProductDetailResponse {
  data: AdminProductDetail;
}

export interface RawAdminUsersListResponse {
  data:
    | AdminUserSummary[]
    | {
        users?: AdminUserSummary[];
      };
}

export interface RawAdminUserDetailResponse {
  data:
    | AdminUserDetail
    | {
        user?: AdminUserDetail;
      };
}

export interface RawAdminOrdersListResponse {
  data:
    | AdminOrderSummary[]
    | {
        orders?: AdminOrderSummary[];
      };
}

export interface RawAdminOrderDetailResponse {
  data:
    | AdminOrderDetail
    | {
        order?: AdminOrderDetail;
      };
}

export interface RawAdminProductsListResponse {
  data:
    | AdminProductSummary[]
    | {
        products?: AdminProductSummary[];
      };
}

export interface RawAdminProductDetailResponse {
  data:
    | AdminProductDetail
    | {
        product?: AdminProductDetail;
      };
}
