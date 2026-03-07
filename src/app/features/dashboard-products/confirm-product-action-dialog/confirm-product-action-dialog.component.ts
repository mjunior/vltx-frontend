import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

export interface ConfirmProductActionDialogData {
  title: string;
  message: string;
  confirmLabel: string;
  tone?: 'danger' | 'warning';
}

@Component({
  selector: 'app-confirm-product-action-dialog',
  standalone: true,
  imports: [MatDialogModule],
  templateUrl: './confirm-product-action-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmProductActionDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ConfirmProductActionDialogComponent, boolean>);
  readonly data = inject<ConfirmProductActionDialogData>(MAT_DIALOG_DATA);

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }
}
