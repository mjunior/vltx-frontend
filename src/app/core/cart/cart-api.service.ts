import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';
import { CartResponse, CheckoutPaymentMethod, CheckoutResponse } from './cart.models';

@Injectable({
  providedIn: 'root'
})
export class CartApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  ensureCart(): Observable<CartResponse> {
    return this.http.post<CartResponse>(this.apiConfig.buildUrl('/cart'), {});
  }

  addItem(payload: { productId: string; quantity: number }): Observable<CartResponse> {
    return this.http.post<CartResponse>(this.apiConfig.buildUrl('/cart/items'), {
      cart_item: {
        product_id: payload.productId,
        quantity: payload.quantity
      }
    });
  }

  updateItem(cartItemId: string, quantity: number): Observable<CartResponse> {
    return this.http.patch<CartResponse>(this.apiConfig.buildUrl(`/cart/items/${cartItemId}`), {
      cart_item: {
        quantity
      }
    });
  }

  removeItem(cartItemId: string): Observable<CartResponse> {
    return this.http.delete<CartResponse>(this.apiConfig.buildUrl(`/cart/items/${cartItemId}`));
  }

  checkout(paymentMethod: CheckoutPaymentMethod): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(this.apiConfig.buildUrl('/cart/checkout'), {
      checkout: {
        payment_method: paymentMethod
      }
    });
  }
}
