import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiConfigService } from '../../core/config/api-config.service';
import {
  AdminBalanceAdjustmentPayload,
  AdminBalanceAdjustmentResponse,
  AdminDashboardResponse,
  AdminOrderDetailResponse,
  AdminOrdersListResponse,
  AdminProductDetailResponse,
  AdminProductSoftDeleteResponse,
  AdminProductsListResponse,
  AdminUserActivationResponse,
  AdminUserDetailResponse,
  AdminUserListResponse,
  AdminUserUpdatePayload,
  RawAdminOrderDetailResponse,
  RawAdminOrdersListResponse,
  RawAdminProductDetailResponse,
  RawAdminProductsListResponse,
  RawAdminUserDetailResponse,
  RawAdminUsersListResponse,
} from './admin-console.models';

@Injectable({
  providedIn: 'root',
})
export class AdminConsoleApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  listUsers(): Observable<AdminUserListResponse> {
    return this.http
      .get<RawAdminUsersListResponse>(this.apiConfig.buildUrl('/admin/users'))
      .pipe(map((response) => ({ data: { users: this.extractUsers(response) } })));
  }

  getUserById(userId: string): Observable<AdminUserDetailResponse> {
    return this.http
      .get<RawAdminUserDetailResponse>(this.apiConfig.buildUrl(`/admin/users/${userId}`))
      .pipe(map((response) => ({ data: this.extractUser(response) })));
  }

  deactivateUser(userId: string): Observable<AdminUserActivationResponse> {
    return this.http.patch<AdminUserActivationResponse>(
      this.apiConfig.buildUrl(`/admin/users/${userId}/deactivate`),
      {},
    );
  }

  updateUser(userId: string, payload: AdminUserUpdatePayload): Observable<AdminUserDetailResponse> {
    return this.http
      .patch<RawAdminUserDetailResponse>(this.apiConfig.buildUrl(`/admin/users/${userId}`), payload)
      .pipe(map((response) => ({ data: this.extractUser(response) })));
  }

  createBalanceAdjustment(
    userId: string,
    payload: AdminBalanceAdjustmentPayload,
  ): Observable<AdminBalanceAdjustmentResponse> {
    return this.http.post<AdminBalanceAdjustmentResponse>(
      this.apiConfig.buildUrl(`/admin/users/${userId}/balance-adjustments`),
      payload,
    );
  }

  getDashboardSnapshot(): Observable<AdminDashboardResponse> {
    return this.http.get<AdminDashboardResponse>(this.apiConfig.buildUrl('/admin/dashboard'));
  }

  listOrders(): Observable<AdminOrdersListResponse> {
    return this.http
      .get<RawAdminOrdersListResponse>(this.apiConfig.buildUrl('/admin/orders'))
      .pipe(map((response) => ({ data: { orders: this.extractOrders(response) } })));
  }

  getOrderById(orderId: string): Observable<AdminOrderDetailResponse> {
    return this.http
      .get<RawAdminOrderDetailResponse>(this.apiConfig.buildUrl(`/admin/orders/${orderId}`))
      .pipe(map((response) => ({ data: this.extractOrder(response) })));
  }

  listProducts(): Observable<AdminProductsListResponse> {
    return this.http
      .get<RawAdminProductsListResponse>(this.apiConfig.buildUrl('/admin/products'))
      .pipe(map((response) => ({ data: { products: this.extractProducts(response) } })));
  }

  getProductById(productId: string): Observable<AdminProductDetailResponse> {
    return this.http
      .get<RawAdminProductDetailResponse>(this.apiConfig.buildUrl(`/admin/products/${productId}`))
      .pipe(map((response) => ({ data: this.extractProduct(response) })));
  }

  softDeleteProduct(productId: string): Observable<AdminProductSoftDeleteResponse> {
    return this.http.patch<AdminProductSoftDeleteResponse>(
      this.apiConfig.buildUrl(`/admin/products/${productId}/soft_delete`),
      {},
    );
  }

  private extractUsers(
    response: RawAdminUsersListResponse,
  ): AdminUserListResponse['data']['users'] {
    if (Array.isArray(response.data)) {
      return response.data;
    }

    return response.data.users ?? [];
  }

  private extractUser(response: RawAdminUserDetailResponse): AdminUserDetailResponse['data'] {
    if (response.data && 'id' in response.data) {
      return response.data;
    }

    if (response.data.user) {
      return response.data.user;
    }

    throw new Error('Invalid admin user detail response shape.');
  }

  private extractOrders(
    response: RawAdminOrdersListResponse,
  ): AdminOrdersListResponse['data']['orders'] {
    if (Array.isArray(response.data)) {
      return response.data;
    }

    return response.data.orders ?? [];
  }

  private extractOrder(response: RawAdminOrderDetailResponse): AdminOrderDetailResponse['data'] {
    if (response.data && 'id' in response.data) {
      return response.data;
    }

    if (response.data.order) {
      return response.data.order;
    }

    throw new Error('Invalid admin order detail response shape.');
  }

  private extractProducts(
    response: RawAdminProductsListResponse,
  ): AdminProductsListResponse['data']['products'] {
    if (Array.isArray(response.data)) {
      return response.data;
    }

    return response.data.products ?? [];
  }

  private extractProduct(
    response: RawAdminProductDetailResponse,
  ): AdminProductDetailResponse['data'] {
    if (response.data && 'id' in response.data) {
      return response.data;
    }

    if (response.data.product) {
      return response.data.product;
    }

    throw new Error('Invalid admin product detail response shape.');
  }
}
