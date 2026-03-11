import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-placeholder-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-placeholder.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPlaceholderPageComponent {
  private readonly route = inject(ActivatedRoute);

  readonly eyebrow = this.route.snapshot.data['eyebrow'] as string;
  readonly title = this.route.snapshot.data['title'] as string;
  readonly description = this.route.snapshot.data['description'] as string;
}
