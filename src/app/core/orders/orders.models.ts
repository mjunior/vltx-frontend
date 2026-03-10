export type OrderActorRole = 'buyer' | 'seller';

export type OrderStatus =
  | 'paid'
  | 'in_separation'
  | 'confirmed'
  | 'delivered'
  | 'contested'
  | 'refunded'
  | 'cancelled'
  | 'canceled'
  | string;

export interface OrderAvailableActions {
  can_advance: boolean;
  can_approve_contest: boolean;
  can_cancel: boolean;
  can_refund: boolean;
  can_deliver: boolean;
  can_contest: boolean;
  can_rate: boolean;
}

export interface OrderItemAvailableActions {
  can_rate: boolean;
}

export interface OrderItem {
  id: string;
  product_id: string;
  product_title: string;
  quantity: number;
  unit_price_cents: number;
  line_subtotal_cents: number;
  available_actions: OrderItemAvailableActions;
}

export interface OrderItemRatingPayload {
  rating: {
    score: number;
    comment: string;
  };
}

export interface OrderItemRatingResponse {
  data: {
    product_rating_id: string;
    seller_rating_id: string;
  };
}

export interface OrderTransition {
  id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  action: string;
  actor_id: string;
  actor_role: OrderActorRole | string;
  position: number;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface OrderSummary {
  id: string;
  buyer_id: string;
  seller_id: string;
  status: OrderStatus;
  actor_role: OrderActorRole;
  available_actions: OrderAvailableActions;
  items: OrderItem[];
  checkout_group_id?: string | null;
  orders_count?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface OrderDetail extends OrderSummary {
  transitions: OrderTransition[];
}

export interface OrdersListResponse {
  data: OrderSummary[];
}

export interface OrderDetailResponse {
  data: OrderDetail;
}

export interface RawOrdersListResponse {
  data:
    | OrderSummary[]
    | {
        orders?: OrderSummary[];
        items?: OrderSummary[];
      };
}

export interface RawOrderDetailResponse {
  data:
    | OrderDetail
    | {
        order?: OrderDetail;
      };
}
