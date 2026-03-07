import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, finalize, mapTo, shareReplay, switchMap, tap } from 'rxjs/operators';
import { AuthSessionService } from '../auth/auth-session.service';
import { AddToCartPayload, CartResponse } from './cart.models';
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

    const snapshot = this.cartState.createSnapshot();
    const nextQuantity = current.quantity + 1;
    this.cartState.incrementQty(productId);

    this.cartApi.updateItem(current.cartItemId, nextQuantity).subscribe({
      next: (response) => this.applyBackendCart(response),
      error: (error: unknown) => {
        this.cartState.restoreSnapshot(snapshot);
        this.handleError(error, 'update');
      }
    });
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

    const snapshot = this.cartState.createSnapshot();
    const nextQuantity = current.quantity - 1;
    this.cartState.decrementQty(productId);

    this.cartApi.updateItem(current.cartItemId, nextQuantity).subscribe({
      next: (response) => this.applyBackendCart(response),
      error: (error: unknown) => {
        this.cartState.restoreSnapshot(snapshot);
        this.handleError(error, 'update');
      }
    });
  }

  removeItem(productId: string): void {
    const current = this.cartState.findByProductId(productId);
    if (!current || !current.cartItemId || !this.authSession.isAuthenticated) {
      return;
    }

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

  private applyBackendCart(response: CartResponse): void {
    this.cartState.setFromBackendCart(response.data.cart);
    this.cartLoaded = true;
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
