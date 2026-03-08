import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, finalize, map, mapTo, shareReplay, switchMap, tap } from 'rxjs/operators';
import { AuthSessionService } from '../auth/auth-session.service';
import { AddToCartPayload, BackendCart, CartResponse, CheckoutResponse, CheckoutResult } from './cart.models';
import { CartApiService } from './cart-api.service';
import { CartStateService } from './cart-state.service';

@Injectable({
  providedIn: 'root'
})
export class CartFacadeService {
  private readonly authSession = inject(AuthSessionService);
  private readonly cartApi = inject(CartApiService);
  private readonly cartState = inject(CartStateService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  private cartLoaded = false;
  private ensureCartInFlight$: Observable<void> | null = null;
  private readonly quantityUpdateDebounceMs = 300;
  private readonly pendingQuantityUpdateTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly pendingQuantityRollbackSnapshots = new Map<string, ReturnType<CartStateService['createSnapshot']>>();

  addProduct(payload: AddToCartPayload, sourceUrl?: string): void {
    if (!this.handleAuthenticated(sourceUrl)) {
      return;
    }

    const snapshot = this.cartState.createSnapshot();
    const quantity = payload.quantity ?? 1;
    this.cartState.addItemOptimistic(payload);
    this.cartState.openDrawer();

    this.ensureCartLoaded$()
      .pipe(switchMap(() => this.cartApi.addItem({ productId: payload.productId, quantity })))
      .subscribe({
        next: (response) => this.applyBackendCart(response),
        error: (error: unknown) => {
          this.cartState.restoreSnapshot(snapshot);
          this.handleError(error, 'add');
        }
      });
  }

  incrementItem(productId: string): void {
    const current = this.cartState.findByProductId(productId);
    if (!current || !current.cartItemId || !this.authSession.isAuthenticated) {
      return;
    }

    this.ensureRollbackSnapshot(productId);
    this.cartState.incrementQty(productId);
    this.scheduleDebouncedQuantityUpdate(productId, current.cartItemId);
  }

  decrementItem(productId: string): void {
    const current = this.cartState.findByProductId(productId);
    if (!current || !current.cartItemId || !this.authSession.isAuthenticated) {
      return;
    }

    if (current.quantity <= 1) {
      this.removeItem(productId);
      return;
    }

    this.ensureRollbackSnapshot(productId);
    this.cartState.decrementQty(productId);
    this.scheduleDebouncedQuantityUpdate(productId, current.cartItemId);
  }

  removeItem(productId: string): void {
    const current = this.cartState.findByProductId(productId);
    if (!current || !current.cartItemId || !this.authSession.isAuthenticated) {
      return;
    }

    this.clearPendingQuantityUpdate(productId);
    const snapshot = this.cartState.createSnapshot();
    this.cartState.removeItem(productId);

    this.cartApi.removeItem(current.cartItemId).subscribe({
      next: (response) => this.applyBackendCart(response),
      error: (error: unknown) => {
        this.cartState.restoreSnapshot(snapshot);
        this.handleError(error, 'remove');
      }
    });
  }

  toggleDrawer(): void {
    const shouldOpen = !this.cartState.isDrawerOpen();
    this.cartState.toggleDrawer();

    if (shouldOpen && this.authSession.isAuthenticated) {
      this.ensureCartLoaded();
    }
  }

  ensureCartLoaded(): void {
    if (!this.authSession.isAuthenticated) {
      return;
    }

    this.ensureCartLoaded$().subscribe({
      error: () => {
        this.openCartErrorSnack('Não foi possível carregar o carrinho agora.');
      }
    });
  }

  checkoutWithWallet(): Observable<CheckoutResult> {
    if (!this.handleAuthenticated(this.router.url ?? '/')) {
      return of({ success: false, message: 'Efetue login para finalizar a compra.' });
    }

    return this.ensureCartLoaded$().pipe(
      switchMap(() => this.cartApi.checkout('wallet')),
      map((response) => {
        this.cartState.clearCart();
        this.cartLoaded = false;
        return {
          success: true,
          response
        };
      }),
      catchError((error: unknown) =>
        of({
          success: false,
          message: this.mapCheckoutError(error),
          errorStatus: error instanceof HttpErrorResponse ? error.status : undefined
        })
      )
    );
  }

  private ensureCartLoaded$(): Observable<void> {
    if (this.cartLoaded) {
      return of(void 0);
    }

    if (!this.ensureCartInFlight$) {
      this.ensureCartInFlight$ = this.cartApi.ensureCart().pipe(
        tap((response) => this.applyBackendCart(response)),
        mapTo(void 0),
        finalize(() => {
          this.ensureCartInFlight$ = null;
        }),
        shareReplay(1)
      );
    }

    return this.ensureCartInFlight$;
  }

  private applyBackendCart(response: CartResponse | CheckoutResponse | { data: { cart: BackendCart } }): void {
    this.cartState.setFromBackendCart(response.data.cart);
    this.cartLoaded = true;
  }

  private mapCheckoutError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 401) {
        return 'Sessão inválida. Faça login novamente para concluir o checkout.';
      }

      if (error.status === 404) {
        return 'Nenhum carrinho ativo foi encontrado para concluir esta compra.';
      }

      if (error.status === 422) {
        return 'Não foi possível finalizar a compra com carteira. Verifique o carrinho e tente novamente.';
      }
    }

    return 'Não foi possível concluir o checkout no momento. Tente novamente em instantes.';
  }

  private ensureRollbackSnapshot(productId: string): void {
    if (!this.pendingQuantityRollbackSnapshots.has(productId)) {
      this.pendingQuantityRollbackSnapshots.set(productId, this.cartState.createSnapshot());
    }
  }

  private scheduleDebouncedQuantityUpdate(productId: string, fallbackCartItemId: string): void {
    this.clearPendingQuantityUpdate(productId);

    const timerId = setTimeout(() => {
      this.flushDebouncedQuantityUpdate(productId, fallbackCartItemId);
    }, this.quantityUpdateDebounceMs);

    this.pendingQuantityUpdateTimers.set(productId, timerId);
  }

  private flushDebouncedQuantityUpdate(productId: string, fallbackCartItemId: string): void {
    this.pendingQuantityUpdateTimers.delete(productId);

    const item = this.cartState.findByProductId(productId);
    const cartItemId = item?.cartItemId ?? fallbackCartItemId;
    if (!item || !cartItemId) {
      this.pendingQuantityRollbackSnapshots.delete(productId);
      return;
    }

    const rollbackSnapshot = this.pendingQuantityRollbackSnapshots.get(productId) ?? this.cartState.createSnapshot();
    this.pendingQuantityRollbackSnapshots.delete(productId);

    this.cartApi.updateItem(cartItemId, item.quantity).subscribe({
      next: (response) => this.applyBackendCart(response),
      error: (error: unknown) => {
        this.cartState.restoreSnapshot(rollbackSnapshot);
        this.handleError(error, 'update');
      }
    });
  }

  private clearPendingQuantityUpdate(productId: string): void {
    const currentTimer = this.pendingQuantityUpdateTimers.get(productId);
    if (currentTimer) {
      clearTimeout(currentTimer);
      this.pendingQuantityUpdateTimers.delete(productId);
    }
    this.pendingQuantityRollbackSnapshots.delete(productId);
  }

  private handleAuthenticated(sourceUrl?: string): boolean {
    if (this.authSession.isAuthenticated) {
      return true;
    }

    const returnUrl = sourceUrl ?? this.router.url ?? '/';
    this.snackBar.open('Efetue login para prosseguir.', 'Fechar', { duration: 3500 });
    void this.router.navigate(['/login'], { queryParams: { returnUrl } });
    return false;
  }

  private handleError(error: unknown, action: 'add' | 'update' | 'remove'): void {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 422 && action === 'add') {
        this.openCartErrorSnack('Não foi possível adicionar este produto ao carrinho.');
        return;
      }

      if (error.status === 404 && (action === 'update' || action === 'remove')) {
        this.openCartErrorSnack('Item não está mais disponível no carrinho.');
        this.cartLoaded = false;
        this.ensureCartLoaded$()
          .pipe(
            catchError(() => {
              return of(void 0);
            })
          )
          .subscribe();
        return;
      }
    }

    this.openCartErrorSnack('Não foi possível atualizar o carrinho. Tente novamente.');
  }

  private openCartErrorSnack(message: string): void {
    this.snackBar.open(message, 'Fechar', {
      duration: 4500,
      verticalPosition: 'top',
      horizontalPosition: 'center',
      panelClass: ['vltx-cart-error-snackbar']
    });
  }
}
