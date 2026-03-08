import { ChangeDetectionStrategy, Component, OnDestroy, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { CartFacadeService } from '../../../core/cart/cart-facade.service';
import { CartItem } from '../../../core/cart/cart.models';

type PaymentOptionId = 'wallet' | 'pix' | 'credit_card';

interface PaymentOption {
  id: PaymentOptionId;
  label: string;
  subtitle: string;
  available: boolean;
}

export interface CartCheckoutDialogData {
  items: CartItem[];
  subtotal: number;
  totalQuantity: number;
}

@Component({
  selector: 'app-cart-checkout-dialog',
  standalone: true,
  imports: [MatDialogModule],
  templateUrl: './cart-checkout-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartCheckoutDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<CartCheckoutDialogComponent, boolean>);
  private readonly router = inject(Router);
  private readonly cartFacade = inject(CartFacadeService);

  readonly data = inject<CartCheckoutDialogData>(MAT_DIALOG_DATA);
  readonly selectedPayment = signal<PaymentOptionId>('wallet');
  readonly submitting = signal(false);
  readonly checkoutSucceeded = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly loadingLabel = signal('Aguardando confirmação...');
  readonly loadingProgress = signal(8);
  private readonly redirectDelayMs = 1400;
  private loadingTimer: number | null = null;
  private redirectTimer: number | null = null;

  readonly paymentOptions: PaymentOption[] = [
    {
      id: 'wallet',
      label: 'VLTXCoins',
      subtitle: 'Carteira interna',
      available: true
    },
    {
      id: 'pix',
      label: 'PIX',
      subtitle: 'Transferência instantânea',
      available: false
    },
    {
      id: 'credit_card',
      label: 'Credit Card',
      subtitle: 'Cartão de crédito',
      available: false
    }
  ];

  ngOnDestroy(): void {
    this.clearTimers();
  }

  selectPayment(option: PaymentOption): void {
    if (!option.available || this.submitting() || this.checkoutSucceeded()) {
      return;
    }

    this.selectedPayment.set(option.id);
  }

  onCancel(): void {
    if (this.checkoutSucceeded()) {
      return;
    }
    this.dialogRef.close(false);
  }

  onConfirm(): void {
    if (this.submitting() || this.checkoutSucceeded() || this.selectedPayment() !== 'wallet') {
      return;
    }

    this.errorMessage.set(null);
    this.startBackendValidationSimulation();
    this.submitting.set(true);

    this.cartFacade
      .checkoutWithWallet()
      .pipe(
        finalize(() => {
          this.submitting.set(false);
          this.stopLoadingSimulation();
        })
      )
      .subscribe((result) => {
        if (!result.success) {
          if (result.errorStatus === 422) {
            this.playPaymentRefusedSound();
          }
          this.errorMessage.set(result.message ?? 'Não foi possível concluir o checkout.');
          return;
        }

        this.loadingLabel.set('Pagamento aprovado. Preparando redirecionamento...');
        this.loadingProgress.set(100);
        this.checkoutSucceeded.set(true);
        this.playCheckoutSuccessEffect();

        this.redirectTimer = window.setTimeout(() => {
          this.dialogRef.close(true);
          void this.navigateWithTransition('/dashboard/orders');
        }, this.redirectDelayMs);
      });
  }

  formatCurrency(value: number): string {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  trackByProductId(_index: number, item: CartItem): string {
    return item.productId;
  }

  private playCheckoutSuccessEffect(): void {
    if (typeof window === 'undefined' || 'jasmine' in window) {
      return;
    }
    void import('canvas-confetti')
      .then(({ default: confetti }) => {
        const palette = ['#7c3aed', '#9d5cf6', '#c084fc', '#ef4444', '#ffffff'];

        const shoot = (particleCount: number, spread: number, originX: number, velocity: number): void => {
          confetti({
            particleCount,
            spread,
            startVelocity: velocity,
            scalar: 0.95,
            ticks: 220,
            gravity: 0.8,
            zIndex: 7000,
            colors: palette,
            origin: { x: originX, y: 0.62 }
          });
        };

        shoot(90, 68, 0.25, 48);
        shoot(90, 68, 0.75, 48);

        window.setTimeout(() => {
          shoot(120, 105, 0.5, 40);
        }, 180);

        window.setTimeout(() => {
          shoot(60, 50, 0.5, 28);
        }, 420);
      })
      .catch(() => undefined);
  }

  private playPaymentRefusedSound(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const audio = new Audio('/sounds/tf_nemesis.mp3');
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  }

  private startBackendValidationSimulation(): void {
    this.stopLoadingSimulation();
    const phases = [
      { label: 'Criptografando transação wallet...', progress: 24 },
      { label: 'Validando assinatura no backend...', progress: 52 },
      { label: 'Executando antifraude e reconciliação...', progress: 74 },
      { label: 'Preparando ordem para confirmação...', progress: 90 }
    ];

    let index = 0;
    this.loadingLabel.set(phases[0].label);
    this.loadingProgress.set(phases[0].progress);

    this.loadingTimer = window.setInterval(() => {
      index = Math.min(index + 1, phases.length - 1);
      this.loadingLabel.set(phases[index].label);
      this.loadingProgress.set(phases[index].progress);
    }, 520);
  }

  private stopLoadingSimulation(): void {
    if (!this.loadingTimer) {
      return;
    }

    clearInterval(this.loadingTimer);
    this.loadingTimer = null;
  }

  private clearTimers(): void {
    this.stopLoadingSimulation();

    if (!this.redirectTimer) {
      return;
    }

    clearTimeout(this.redirectTimer);
    this.redirectTimer = null;
  }

  private navigateWithTransition(route: string): Promise<boolean> {
    const navigate = () => this.router.navigate([route]);
    if (typeof window !== 'undefined' && 'jasmine' in window) {
      return navigate();
    }

    const doc = document as Document & {
      startViewTransition?: (updateCallback: () => void | Promise<void>) => { finished: Promise<void> };
    };

    if (typeof document === 'undefined' || !doc.startViewTransition) {
      return navigate();
    }

    const navigationPromise = navigate();
    try {
      doc.startViewTransition(() => undefined);
    } catch {
      return navigationPromise;
    }
    return navigationPromise;
  }
}
