import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface HeroStat {
  id: string;
  value: string;
  label: string;
  tone?: 'accent' | 'red';
}

export interface HeroFeature {
  title: string;
  subtitle: string;
  price: string;
  previousPrice?: string;
  badge?: string;
  emoji: string;
}

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [NgClass],
  templateUrl: './hero-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeroSectionComponent {
  readonly headline = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly stats = input<HeroStat[]>([]);
  readonly featured = input.required<HeroFeature>();
  readonly secondaryHighlights = input<HeroFeature[]>([]);

  readonly exploreClick = output<void>();
  readonly startSellingClick = output<void>();
}
