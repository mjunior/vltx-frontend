import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { CartFacadeService } from '../../../core/cart/cart-facade.service';
import { CartStateService } from '../../../core/cart/cart-state.service';
import { UserStateService } from '../../../core/state/user-state.service';

export interface NavCategoryLink {
  id: string;
  label: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavbarComponent {
  private readonly authSession = inject(AuthSessionService);
  private readonly userState = inject(UserStateService);
  private readonly cartFacade = inject(CartFacadeService);
  private readonly cartState = inject(CartStateService);
  private readonly router = inject(Router);

  readonly categories = input<NavCategoryLink[]>([]);
  readonly profileLabel = input('Entrar');
  readonly isAuthenticated = this.userState.isAuthenticated;
  readonly user = this.userState.user;
  readonly accountRoute = computed(() => (this.isAuthenticated() ? '/dashboard/home' : '/login'));
  readonly accountLabel = computed(() => (this.isAuthenticated() ? 'Profile' : this.profileLabel()));
  readonly accountPhotoUrl = computed(() => this.user()?.photoUrl ?? null);
  readonly accountInitial = computed(() => {
    const email = this.user()?.email?.trim() ?? '';
    return email.length > 0 ? email.charAt(0).toUpperCase() : 'U';
  });
  readonly cartQuantity = this.cartState.totalQuantity;
  readonly logoutSubmitting = signal(false);

  onCartToggle(): void {
    this.cartFacade.toggleDrawer();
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
}
