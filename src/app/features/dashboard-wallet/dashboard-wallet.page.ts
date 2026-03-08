import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { Wallet, WalletApiService, WalletTransaction } from '../../core/services/wallet-api.service';

type WalletViewState = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-dashboard-wallet-page',
  standalone: true,
  templateUrl: './dashboard-wallet.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardWalletPageComponent {
  private readonly walletApi = inject(WalletApiService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly state = signal<WalletViewState>('loading');
  readonly wallet = signal<Wallet | null>(null);
  readonly transactions = signal<WalletTransaction[]>([]);
  readonly displayBalance = signal(0);
  readonly errorMessage = signal<string | null>(null);

  private balanceAnimationFrame: number | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.cancelBalanceAnimation());
    this.loadWalletData();
  }

  retry(): void {
    this.loadWalletData();
  }

  trackByTransactionId(_index: number, transaction: WalletTransaction): string {
    return transaction.id;
  }

  formatCurrencyFromCents(cents: number): string {
    return `R$ ${(cents / 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  formatDateTime(value: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short'
    }).format(new Date(value));
  }

  transactionTypeLabel(type: string): string {
    return type === 'credit' ? 'Entrada' : type === 'debit' ? 'Saida' : this.toTitle(type);
  }

  transactionValueLabel(transaction: WalletTransaction): string {
    const signalPrefix = transaction.transaction_type === 'debit' ? '-' : '+';
    return `${signalPrefix}${this.formatCurrencyFromCents(transaction.amount_cents)}`;
  }

  referenceLabel(type: string): string {
    const referenceMap: Record<string, string> = {
      cart_checkout: 'Checkout do carrinho',
      seed: 'Carga inicial'
    };

    return referenceMap[type] ?? this.toTitle(type);
  }

  transactionTypeClasses(type: string): string {
    return type === 'credit'
      ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
      : 'border-red-400/30 bg-red-500/10 text-red-200';
  }

  transactionAmountClasses(type: string): string {
    return type === 'credit' ? 'text-emerald-300' : 'text-red-200';
  }

  private loadWalletData(): void {
    this.cancelBalanceAnimation();
    this.state.set('loading');
    this.errorMessage.set(null);

    forkJoin({
      walletResponse: this.walletApi.getWallet(),
      transactionsResponse: this.walletApi.getTransactions()
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ walletResponse, transactionsResponse }) => {
          const sortedTransactions = [...transactionsResponse.data.transactions].sort(
            (left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime()
          );

          this.wallet.set(walletResponse.data);
          this.transactions.set(sortedTransactions);
          this.state.set('success');
          this.animateBalance(walletResponse.data.current_balance_cents / 100);
        },
        error: () => {
          this.wallet.set(null);
          this.transactions.set([]);
          this.displayBalance.set(0);
          this.state.set('error');
          this.errorMessage.set('Nao foi possivel carregar sua carteira no momento.');
        }
      });
  }

  private animateBalance(targetValue: number): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.displayBalance.set(targetValue);
      return;
    }

    this.cancelBalanceAnimation();
    this.displayBalance.set(0);

    const duration = 1100;
    let startTime: number | null = null;

    const step = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 4);
      this.displayBalance.set(Number((targetValue * easedProgress).toFixed(2)));

      if (progress < 1) {
        this.balanceAnimationFrame = window.requestAnimationFrame(step);
      } else {
        this.displayBalance.set(targetValue);
        this.balanceAnimationFrame = null;
      }
    };

    this.balanceAnimationFrame = window.requestAnimationFrame(step);
  }

  private cancelBalanceAnimation(): void {
    if (this.balanceAnimationFrame !== null && isPlatformBrowser(this.platformId)) {
      window.cancelAnimationFrame(this.balanceAnimationFrame);
    }

    this.balanceAnimationFrame = null;
  }

  private toTitle(value: string): string {
    return value
      .replace(/[_-]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
}
