import { computed, inject, Injectable } from '@angular/core';
import { AuthSessionService } from '../auth/auth-session.service';

@Injectable({
  providedIn: 'root'
})
export class UserStateService {
  private readonly authSession = inject(AuthSessionService);

  readonly session = computed(() => this.authSession.session());
  readonly user = computed(() => this.session()?.user ?? null);
  readonly isAuthenticated = computed(() => this.authSession.isAuthenticated);
}
