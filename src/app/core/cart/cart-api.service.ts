import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { AddToCartPayload, CartAddResult } from './cart.models';

@Injectable({
  providedIn: 'root'
})
export class CartApiService {
  private simulateAddError = false;

  setSimulateAddError(value: boolean): void {
    this.simulateAddError = value;
  }

  addItem(payload: AddToCartPayload): Observable<CartAddResult> {
    if (this.simulateAddError) {
      return throwError(() => new Error('Falha ao adicionar item no carrinho (mock).'));
    }

    return of({
      data: {
        productId: payload.productId,
        quantityAdded: payload.quantity ?? 1
      }
    }).pipe(delay(120));
  }
}
