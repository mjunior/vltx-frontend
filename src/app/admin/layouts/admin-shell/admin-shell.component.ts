import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, finalize } from 'rxjs/operators';
import { AdminSessionService } from '../../auth/admin-session.service';

interface AdminNavItem {
  label: string;
  route: string;
}

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-shell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminShellComponent {
  private readonly router = inject(Router);
  private readonly adminSession = inject(AdminSessionService);

  readonly admin = computed(() => this.adminSession.currentAdmin);
  readonly logoutSubmitting = signal(false);
  readonly currentUrl = signal(this.normalizeUrl(this.router.url));
  readonly navItems: AdminNavItem[] = [
    { label: 'Visao geral', route: '/admin/overview' },
    { label: 'Usuarios', route: '/admin/users' },
    { label: 'Pedidos', route: '/admin/orders' },
    { label: 'Produtos', route: '/admin/products' },
    { label: 'Verificacoes', route: '/admin/verifications' },
    { label: 'Relatorios', route: '/admin/reports' },
    { label: 'Configuracoes', route: '/admin/settings' },
  ];
  readonly currentSectionLabel = computed(() => {
    const current = this.currentUrl();

    if (current.startsWith('/admin/users/')) {
      return 'Usuarios';
    }
    if (current.startsWith('/admin/orders/')) {
      return 'Pedidos';
    }

    return (
      this.navItems.find((item) => item.route === current)?.label ??
      current.replace('/admin/', '').replace('/', ' / ') ??
      'Painel'
    );
  });

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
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
    this.adminSession
      .logout()
      .pipe(finalize(() => this.logoutSubmitting.set(false)))
      .subscribe(() => {
        void this.router.navigateByUrl('/admin/login');
      });
  }

  private normalizeUrl(url: string): string {
    const withoutQuery = url.split('?')[0] || '';
    const trimmed = withoutQuery.replace(/\/+$/, '');
    return trimmed || '/';
  }
}
