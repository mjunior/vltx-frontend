import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';

export interface CreateProductPayload {
  product: {
    title: string;
    description: string;
    price: string;
    stock_quantity: number;
  };
}

export interface UpdateProductPayload {
  product: {
    title?: string;
    description?: string;
    price?: string;
    stock_quantity?: number;
    active?: boolean;
  };
}

export interface ProductResponseData {
  id: string;
  title: string;
  description: string;
  price: string;
  stock_quantity: number;
  active: boolean;
}

export interface ProductResponse {
  data: ProductResponseData;
}

export interface ProductsListResponse {
  data: ProductResponseData[];
  meta: {
    total: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  listProducts(): Observable<ProductsListResponse> {
    return this.http.get<ProductsListResponse>(this.apiConfig.buildUrl('/products'));
  }

  createProduct(payload: CreateProductPayload): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(this.apiConfig.buildUrl('/products'), payload);
  }

  updateProduct(productId: string, payload: UpdateProductPayload): Observable<ProductResponse> {
    return this.http.patch<ProductResponse>(this.apiConfig.buildUrl(`/products/${productId}`), payload);
  }

  deactivateProduct(productId: string): Observable<ProductResponse> {
    return this.http.patch<ProductResponse>(this.apiConfig.buildUrl(`/products/${productId}/deactivate`), {});
  }

  deleteProduct(productId: string): Observable<void> {
    return this.http.delete<void>(this.apiConfig.buildUrl(`/products/${productId}`));
  }
}
