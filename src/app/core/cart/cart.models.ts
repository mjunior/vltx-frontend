export interface CartItem {
  productId: string;
  cartItemId?: string;
  title: string;
  unitPrice: number;
  quantity: number;
  emoji: string;
}

export interface AddToCartPayload {
  productId: string;
  title: string;
  unitPrice: number;
  quantity?: number;
  emoji?: string;
}

export interface BackendCartItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: string;
  line_subtotal: string;
  title?: string;
  emoji?: string;
  product?: {
    id?: string;
    title?: string;
    description?: string;
    price?: string;
    stock_quantity?: number;
    active?: boolean;
    emoji?: string;
  };
}

export interface BackendCart {
  id: string;
  created_at?: string;
  updated_at?: string;
  total_items: number;
  subtotal: string;
  items: BackendCartItem[];
}

export interface CartResponse {
  data: {
    cart: BackendCart;
  };
}

export type CheckoutPaymentMethod = 'wallet';

export interface CheckoutPayload {
  checkout: {
    payment_method: CheckoutPaymentMethod;
  };
}

export interface OrderPreparationItem {
  product_id: string;
  quantity: number;
  unit_price: string;
  line_subtotal: string;
}

export interface OrderPreparation {
  source_cart_id: string;
  payment_method: CheckoutPaymentMethod;
  currency: string;
  total_items: number;
  subtotal: string;
  prepared_at: string;
  items: OrderPreparationItem[];
}

export interface CheckoutResponse {
  data: {
    cart: BackendCart;
    order_preparation: OrderPreparation;
  };
}

export interface CheckoutResult {
  success: boolean;
  message?: string;
  errorStatus?: number;
  response?: CheckoutResponse;
}

export interface CartRollbackToken {
  productId: string;
  previousQuantity: number;
}
