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

@Injectable({
  providedIn: 'root'
})
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  createProduct(payload: CreateProductPayload): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(this.apiConfig.buildUrl('/products'), payload);
  }
}
