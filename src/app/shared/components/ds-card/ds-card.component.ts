import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-ds-card',
  standalone: true,
  templateUrl: './ds-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DsCardComponent {
  readonly eyebrow = input<string>('');
  readonly title = input.required<string>();
  readonly description = input<string>('');
}
