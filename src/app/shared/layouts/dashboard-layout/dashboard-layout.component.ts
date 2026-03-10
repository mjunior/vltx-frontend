import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { finalize } from 'rxjs/operators';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { UserStateService } from '../../../core/state/user-state.service';

interface DashboardMenuItem {
  label: string;
  route: string;
}

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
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
  readonly currentUrl = signal(this.normalizeUrl(this.router.url));
  readonly dashboardMenuItems: DashboardMenuItem[] = [
    { label: 'Home', route: '/dashboard/home' },
    { label: 'Produtos', route: '/dashboard/products' },
    { label: 'Compras', route: '/dashboard/orders' },
    { label: 'Vendas', route: '/dashboard/sales' },
    { label: 'Carteira', route: '/dashboard/wallet' },
    { label: 'Perfil', route: '/dashboard/profile' },
    { label: 'Relatorios', route: '/dashboard/reports' },
    { label: 'Configuracoes', route: '/dashboard/settings' }
  ];
  readonly showDashboardMenu = computed(() => {
    const normalizedUrl = this.currentUrl();
    const isDashboardLanding =
      normalizedUrl === '/dashboard' ||
      normalizedUrl === '/dashboards';

    if (isDashboardLanding) {
      return false;
    }

    return (
      (normalizedUrl.startsWith('/dashboard/') && normalizedUrl !== '/dashboard') ||
      (normalizedUrl.startsWith('/dashboards/') && normalizedUrl !== '/dashboards')
    );
  });

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe((event) => {
        this.currentUrl.set(this.normalizeUrl(event.urlAfterRedirects));
      });
  }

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

  private normalizeUrl(url: string): string {
    const withoutQuery = url.split('?')[0] || '';
    const trimmed = withoutQuery.replace(/\/+$/, '');
    return trimmed || '/';
  }
}
