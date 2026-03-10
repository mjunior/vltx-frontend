import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';

export interface PendingReceivable {
  order_id: string;
  buyer_id: string;
  amount_cents: number;
  amount: string;
  status: string;
  order_status: string;
}

export interface SellerCreditTransaction {
  order_id: string;
  amount_cents: number;
  amount: string;
  transaction_type: string;
  order_status: string;
}

export interface SellerFinanceSnapshot {
  seller_id: string;
  pending_total_cents: number;
  pending_total: string;
  credited_total_cents: number;
  credited_total: string;
  pending_receivables: PendingReceivable[];
  transaction_history: SellerCreditTransaction[];
}

export interface SellerFinanceResponse {
  data: SellerFinanceSnapshot;
}

@Injectable({
  providedIn: 'root'
})
export class SellerFinanceApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  getFinance(): Observable<SellerFinanceResponse> {
    return this.http.get<SellerFinanceResponse>(this.apiConfig.buildUrl('/seller/finance'));
  }
}
