import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';

export type PublicProductsSort = 'newest' | 'price_asc' | 'price_desc';

export interface PublicProductListItem {
  id: string;
  title: string;
  description: string;
  price: string;
  stock_quantity: number;
}

export interface PublicProductsListResponse {
  data: PublicProductListItem[];
  meta: {
    total: number;
  };
}

export interface PublicProductDetailResponse {
  data: {
    id: string;
    title: string;
    description: string;
    price: number;
    stock_quantity: number;
  };
}

export interface PublicProductsListParams {
  sort?: PublicProductsSort;
  q?: string;
  min_price?: string;
  max_price?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PublicProductsApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  listProducts(params?: PublicProductsListParams): Observable<PublicProductsListResponse> {
    let query = new HttpParams();

    if (params?.sort) {
      query = query.set('sort', params.sort);
    }
    if (params?.q) {
      query = query.set('q', params.q);
    }
    if (params?.min_price) {
      query = query.set('min_price', params.min_price);
    }
    if (params?.max_price) {
      query = query.set('max_price', params.max_price);
    }

    return this.http.get<PublicProductsListResponse>(this.apiConfig.buildUrl('/public/products'), { params: query });
  }

  getProductById(id: string): Observable<PublicProductDetailResponse> {
    return this.http.get<PublicProductDetailResponse>(this.apiConfig.buildUrl(`/public/products/${id}`));
  }
}
