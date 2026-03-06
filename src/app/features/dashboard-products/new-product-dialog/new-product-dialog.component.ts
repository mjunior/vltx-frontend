import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs/operators';
import { ProductApiService, ProductResponseData } from '../../../core/services/product-api.service';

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

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required]],
    description: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock_quantity: [0, [Validators.required, Validators.min(0)]]
  });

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
    this.productApi
      .createProduct({
        product: {
          title: values.title.trim(),
          description: values.description.trim(),
          price: this.normalizePrice(values.price),
          stock_quantity: Math.floor(values.stock_quantity)
        }
      })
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

    return errorCode ? errorMap[errorCode] ?? 'Não foi possível cadastrar o produto.' : 'Erro de conexão com o servidor.';
  }
}
