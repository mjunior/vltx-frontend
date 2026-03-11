import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminUserSummary } from '../../domain/admin-console.models';
import { AdminUserCardVm, mapAdminUserToCardVm } from '../../domain/admin-console-ui.utils';

@Component({
  selector: 'app-admin-users-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-users.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUsersPageComponent implements OnInit {
  private readonly adminConsoleApi = inject(AdminConsoleApiService);

  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly users = signal<AdminUserSummary[]>([]);
  readonly cards = computed<AdminUserCardVm[]>(() =>
    this.users().map((user) => mapAdminUserToCardVm(user)),
  );

  ngOnInit(): void {
    this.loadUsers();
  }

  retryLoad(): void {
    this.loadUsers();
  }

  trackById(_index: number, item: AdminUserCardVm): string {
    return item.id;
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.adminConsoleApi.listUsers().subscribe({
      next: (response) => {
        this.users.set(response.data.users);
        this.loading.set(false);
      },
      error: (error: { error?: { error?: string } }) => {
        this.users.set([]);
        this.loading.set(false);
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
      },
    });
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }

    return 'Nao foi possivel carregar os usuarios da plataforma.';
  }
}
