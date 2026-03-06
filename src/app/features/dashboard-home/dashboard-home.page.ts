import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-home-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard-home.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardHomePageComponent {}
