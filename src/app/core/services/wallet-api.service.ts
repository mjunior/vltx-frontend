import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../config/api-config.service';

export interface Wallet {
  id: string;
  current_balance_cents: number;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  transaction_type: 'credit' | 'debit' | string;
  amount_cents: number;
  balance_after_cents: number;
  reference_type: string;
  reference_id: string;
  created_at: string;
}

export interface WalletResponse {
  data: Wallet;
}

export interface WalletTransactionsResponse {
  data: {
    transactions: WalletTransaction[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class WalletApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(ApiConfigService);

  getWallet(): Observable<WalletResponse> {
    return this.http.get<WalletResponse>(this.apiConfig.buildUrl('/wallet'));
  }

  getTransactions(): Observable<WalletTransactionsResponse> {
    return this.http.get<WalletTransactionsResponse>(this.apiConfig.buildUrl('/wallet/transactions'));
  }
}
