import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ProductHorCardStatusTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral';

@Component({
  selector: 'app-product-hor-card',
  standalone: true,
  templateUrl: './product-hor-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductHorCardComponent {
  readonly icon = input('📦');
  readonly title = input.required<string>();
  readonly meta = input.required<string>();
  readonly price = input.required<string>();
  readonly statusLabel = input.required<string>();
  readonly statusTone = input<ProductHorCardStatusTone>('neutral');

  readonly statusClasses = computed(() => {
    const tone = this.statusTone();

    if (tone === 'success') {
      return 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400';
    }

    if (tone === 'warning') {
      return 'border-amber-500/35 bg-amber-500/15 text-amber-400';
    }

    if (tone === 'info') {
      return 'border-purple/35 bg-purple/15 text-accent';
    }

    if (tone === 'danger') {
      return 'border-red/40 bg-red/10 text-red-bright';
    }

    return 'border-border bg-surface text-text-secondary';
  });
}
