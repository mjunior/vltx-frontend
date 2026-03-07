import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthSessionService } from '../auth/auth-session.service';
import { AddToCartPayload } from './cart.models';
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

  addProduct(payload: AddToCartPayload, sourceUrl?: string): void {
    if (!this.authSession.isAuthenticated) {
      const returnUrl = sourceUrl ?? this.router.url ?? '/';
      this.snackBar.open('Efetue login para prosseguir.', 'Fechar', { duration: 3500 });
      void this.router.navigate(['/login'], { queryParams: { returnUrl } });
      return;
    }

    const rollbackToken = this.cartState.addItemOptimistic(payload);
    this.cartState.openDrawer();

    this.cartApi.addItem(payload).subscribe({
      error: () => {
        this.cartState.rollbackItem(rollbackToken);
        this.snackBar.open('Não foi possível adicionar este item ao carrinho.', 'Fechar', { duration: 3500 });
      }
    });
  }

  toggleDrawer(): void {
    this.cartState.toggleDrawer();
  }
}
