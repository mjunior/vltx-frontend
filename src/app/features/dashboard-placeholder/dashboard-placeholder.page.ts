import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-placeholder-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard-placeholder.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPlaceholderPageComponent {
  private readonly route = inject(ActivatedRoute);

  readonly title = this.route.snapshot.data['title'] as string;
  readonly description = this.route.snapshot.data['description'] as string;
}
