import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { UserStateService } from '../../../core/state/user-state.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  templateUrl: './dashboard-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardLayoutComponent {
  private readonly authSession = inject(AuthSessionService);
  private readonly userState = inject(UserStateService);
  private readonly router = inject(Router);

  readonly isAuthenticated = this.userState.isAuthenticated;
  readonly accountRoute = computed(() => (this.isAuthenticated() ? '/dashboard/profile' : '/login'));
  readonly accountLabel = computed(() => (this.isAuthenticated() ? 'Profile' : 'Login'));
  readonly logoutSubmitting = signal(false);

  onLogout(): void {
    if (this.logoutSubmitting()) {
      return;
    }

    this.logoutSubmitting.set(true);
    this.authSession
      .logout()
      .pipe(finalize(() => this.logoutSubmitting.set(false)))
      .subscribe(() => {
        void this.router.navigateByUrl('/login');
      });
  }
}
