import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs/operators';
import {
  ProductApiService,
  ProductResponseData,
  UpdateProductPayload
} from '../../../core/services/product-api.service';

export type ProductDialogMode = 'create' | 'edit';

export interface NewProductDialogData {
  mode: ProductDialogMode;
  product?: ProductResponseData;
}

@Component({
  selector: 'app-new-product-dialog',
  standalone: true,
  imports: [MatDialogModule, ReactiveFormsModule],
  templateUrl: './new-product-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NewProductDialogComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly productApi = inject(ProductApiService);
  private readonly dialogRef = inject(MatDialogRef<NewProductDialogComponent, ProductResponseData>);
  private readonly data = inject<NewProductDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly mode = signal<ProductDialogMode>(this.data?.mode ?? 'create');

  readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required]],
    description: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock_quantity: [0, [Validators.required, Validators.min(0)]]
  });

  constructor() {
    if (this.mode() === 'edit' && this.data?.product) {
      const product = this.data.product;
      const parsedPrice = Number.parseFloat(product.price);
      this.form.patchValue({
        title: product.title,
        description: product.description,
        price: Number.isNaN(parsedPrice) ? 0 : parsedPrice,
        stock_quantity: product.stock_quantity
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.submitting.set(true);

    const values = this.form.getRawValue();
    this.getSubmitRequest()
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => this.dialogRef.close(response.data),
        error: (error: { error?: { error?: string } }) => {
          this.errorMessage.set(this.mapBackendError(error?.error?.error));
        }
      });
  }

  private normalizePrice(rawValue: number): string {
    return Number(rawValue).toFixed(2);
  }

  private mapBackendError(errorCode?: string): string {
    const errorMap: Record<string, string> = {
      'payload invalido': 'Dados inválidos para cadastro de produto.',
      'token invalido': 'Sessão inválida. Faça login novamente.'
    };

    if (!errorCode) {
      return 'Erro de conexão com o servidor.';
    }

    if (errorMap[errorCode]) {
      return errorMap[errorCode];
    }

    return this.mode() === 'edit' ? 'Não foi possível atualizar o produto.' : 'Não foi possível cadastrar o produto.';
  }

  private getSubmitRequest() {
    const values = this.form.getRawValue();
    const normalizedProduct: UpdateProductPayload['product'] = {
      title: values.title.trim(),
      description: values.description.trim(),
      price: this.normalizePrice(values.price),
      stock_quantity: Math.floor(values.stock_quantity)
    };

    if (this.mode() === 'edit') {
      const productId = this.data?.product?.id;
      if (!productId) {
        throw new Error('Product id is required for edit mode.');
      }

      return this.productApi.updateProduct(productId, { product: normalizedProduct });
    }

    return this.productApi.createProduct({
      product: {
        title: normalizedProduct.title ?? '',
        description: normalizedProduct.description ?? '',
        price: normalizedProduct.price ?? '0.00',
        stock_quantity: normalizedProduct.stock_quantity ?? 0
      }
    });
  }
}
