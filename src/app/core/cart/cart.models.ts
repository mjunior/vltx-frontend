export interface CartItem {
  productId: string;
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

export interface CartAddResult {
  data: {
    productId: string;
    quantityAdded: number;
  };
}

export interface CartRollbackToken {
  productId: string;
  previousQuantity: number;
}
