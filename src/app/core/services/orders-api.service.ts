import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiConfigService } from '../config/api-config.service';
import {
  OrderDetailResponse,
  OrderItemRatingPayload,
  OrderItemRatingResponse,
  OrdersListResponse,
  RawOrderDetailResponse,
  RawOrdersListResponse
} from '../orders/orders.models';

@Injectable({
  providedIn: 'root'
})
export class OrdersApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  listOrders(): Observable<OrdersListResponse> {
    return this.http.get<RawOrdersListResponse>(this.apiConfig.buildUrl('/orders')).pipe(
      map((response) => ({
        data: this.extractOrders(response)
      }))
    );
  }

  getOrderById(orderId: string): Observable<OrderDetailResponse> {
    return this.http.get<RawOrderDetailResponse>(this.apiConfig.buildUrl(`/orders/${orderId}`)).pipe(
      map((response) => ({
        data: this.extractOrder(response)
      }))
    );
  }

  cancelOrder(orderId: string): Observable<OrderDetailResponse> {
    return this.http.post<RawOrderDetailResponse>(this.apiConfig.buildUrl(`/orders/${orderId}/cancel`), {}).pipe(
      map((response) => ({
        data: this.extractOrder(response)
      }))
    );
  }

  deliverOrder(orderId: string): Observable<OrderDetailResponse> {
    return this.http.post<RawOrderDetailResponse>(this.apiConfig.buildUrl(`/orders/${orderId}/deliver`), {}).pipe(
      map((response) => ({
        data: this.extractOrder(response)
      }))
    );
  }

  contestOrder(orderId: string): Observable<OrderDetailResponse> {
    return this.http.post<RawOrderDetailResponse>(this.apiConfig.buildUrl(`/orders/${orderId}/contest`), {}).pipe(
      map((response) => ({
        data: this.extractOrder(response)
      }))
    );
  }

  advanceOrder(orderId: string): Observable<OrderDetailResponse> {
    return this.http.post<RawOrderDetailResponse>(this.apiConfig.buildUrl(`/orders/${orderId}/advance`), {}).pipe(
      map((response) => ({
        data: this.extractOrder(response)
      }))
    );
  }

  approveContest(orderId: string): Observable<OrderDetailResponse> {
    return this.http.post<RawOrderDetailResponse>(this.apiConfig.buildUrl(`/orders/${orderId}/approve_contest`), {}).pipe(
      map((response) => ({
        data: this.extractOrder(response)
      }))
    );
  }

  rateOrderItem(orderId: string, itemId: string, payload: OrderItemRatingPayload): Observable<OrderItemRatingResponse> {
    return this.http.post<OrderItemRatingResponse>(this.apiConfig.buildUrl(`/orders/${orderId}/items/${itemId}/rating`), payload);
  }

  private extractOrders(response: RawOrdersListResponse): OrdersListResponse['data'] {
    if (Array.isArray(response.data)) {
      return response.data;
    }

    if (Array.isArray(response.data?.orders)) {
      return response.data.orders;
    }

    if (Array.isArray(response.data?.items)) {
      return response.data.items;
    }

    return [];
  }

  private extractOrder(response: RawOrderDetailResponse): OrderDetailResponse['data'] {
    if (response.data && 'id' in response.data) {
      return response.data;
    }

    if (response.data?.order) {
      return response.data.order;
    }

    throw new Error('Invalid order detail response shape.');
  }
}
