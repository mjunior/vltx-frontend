import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgClass } from '@angular/common';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-ds-button',
  standalone: true,
  imports: [NgClass],
  templateUrl: './ds-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DsButtonComponent {
  readonly label = input.required<string>();
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false);
  readonly fullWidth = input(false);

  readonly classes = computed(() => {
    const base =
      'inline-flex items-center justify-center gap-2 font-mono uppercase tracking-[0.12em] transition-all duration-200 border focus:outline-none focus-visible:ring-2 focus-visible:ring-purple/60';

    const sizes: Record<ButtonSize, string> = {
      sm: 'px-3 py-2 text-[10px]',
      md: 'px-4 py-2.5 text-[11px]',
      lg: 'px-5 py-3 text-xs'
    };

    const variants: Record<ButtonVariant, string> = {
      primary: 'bg-brand-gradient text-white border-transparent hover:opacity-90',
      secondary:
        'bg-surface text-accent border-purple/40 hover:border-purple hover:bg-purple/15',
      ghost: 'bg-transparent text-text-secondary border-border hover:border-purple hover:text-accent',
      danger: 'bg-red text-white border-red/60 hover:bg-red-bright'
    };

    const fullWidth = this.fullWidth() ? 'w-full' : '';
    const disabled = this.disabled() ? 'cursor-not-allowed opacity-60' : 'cursor-pointer';

    return [base, sizes[this.size()], variants[this.variant()], fullWidth, disabled].join(' ');
  });
}
