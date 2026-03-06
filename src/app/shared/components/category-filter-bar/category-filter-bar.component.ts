import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface CategoryFilterItem {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-category-filter-bar',
  standalone: true,
  templateUrl: './category-filter-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoryFilterBarComponent {
  readonly categories = input<CategoryFilterItem[]>([]);
  readonly activeId = input<string>('all');
  readonly categorySelect = output<string>();
}
