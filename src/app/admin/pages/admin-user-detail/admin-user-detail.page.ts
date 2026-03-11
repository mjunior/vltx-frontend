import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminAdjustmentTransaction, AdminUserDetail } from '../../domain/admin-console.models';
import { mapAdminUserToCardVm } from '../../domain/admin-console-ui.utils';

@Component({
  selector: 'app-admin-user-detail-page',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './admin-user-detail.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUserDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly formBuilder = inject(FormBuilder);
  private readonly adminConsoleApi = inject(AdminConsoleApiService);

  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly deactivating = signal(false);
  readonly savingUser = signal(false);
  readonly adjustingBalance = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly updateError = signal<string | null>(null);
  readonly balanceError = signal<string | null>(null);
  readonly updateSuccessMessage = signal<string | null>(null);
  readonly balanceSuccessMessage = signal<string | null>(null);
  readonly latestAdjustment = signal<AdminAdjustmentTransaction | null>(null);
  readonly user = signal<AdminUserDetail | null>(null);
  readonly userVm = computed(() => {
    const currentUser = this.user();
    return currentUser ? mapAdminUserToCardVm(currentUser) : null;
  });
  readonly currentBalanceCents = computed(() => this.user()?.wallet?.current_balance_cents ?? null);

  readonly userForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    active: [true],
    verification_status: ['unverified', [Validators.required]],
    name: [''],
    address: [''],
  });

  readonly adjustmentForm = this.formBuilder.nonNullable.group({
    transaction_type: ['credit' as 'credit' | 'debit', [Validators.required]],
    amount_cents: [0, [Validators.required, Validators.min(1)]],
    reason: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.loadUser();
  }

  retryLoad(): void {
    this.loadUser();
  }

  deactivateUser(): void {
    const currentUser = this.user();
    if (!currentUser || !currentUser.active || this.deactivating()) {
      return;
    }

    if (!window.confirm(`Desativar globalmente o usuario ${currentUser.email}?`)) {
      return;
    }

    this.deactivating.set(true);
    this.updateError.set(null);
    this.updateSuccessMessage.set(null);

    this.adminConsoleApi
      .deactivateUser(currentUser.id)
      .pipe(finalize(() => this.deactivating.set(false)))
      .subscribe({
        next: (response) => {
          this.user.update((user) =>
            user
              ? {
                  ...user,
                  active: response.data.active,
                }
              : user,
          );
          this.userForm.patchValue({ active: response.data.active });
          this.updateSuccessMessage.set('Usuario desativado com sucesso.');
        },
        error: (error: { error?: { error?: string } }) => {
          this.updateError.set(this.mapMutationError(error?.error?.error));
        },
      });
  }

  saveUser(): void {
    const currentUser = this.user();
    if (!currentUser || this.savingUser()) {
      return;
    }

    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.savingUser.set(true);
    this.updateError.set(null);
    this.updateSuccessMessage.set(null);

    const values = this.userForm.getRawValue();
    this.adminConsoleApi
      .updateUser(currentUser.id, {
        email: values.email.trim(),
        active: values.active,
        verification_status: values.verification_status,
        name: values.name.trim() || null,
        address: values.address.trim() || null,
      })
      .pipe(finalize(() => this.savingUser.set(false)))
      .subscribe({
        next: (response) => {
          this.user.set(response.data);
          this.patchUserForm(response.data);
          this.updateSuccessMessage.set('Dados do usuario atualizados com sucesso.');
        },
        error: (error: { error?: { error?: string } }) => {
          this.updateError.set(this.mapMutationError(error?.error?.error));
        },
      });
  }

  applyBalanceAdjustment(): void {
    const currentUser = this.user();
    if (!currentUser || this.adjustingBalance()) {
      return;
    }
    if (this.adjustmentForm.invalid) {
      this.adjustmentForm.markAllAsTouched();
      return;
    }

    const values = this.adjustmentForm.getRawValue();
    const amount = Number(values.amount_cents);
    if (!Number.isInteger(amount) || amount <= 0) {
      this.balanceError.set('Informe um valor inteiro positivo em centavos.');
      return;
    }

    const currentBalance = currentUser.wallet?.current_balance_cents;
    if (
      values.transaction_type === 'debit' &&
      typeof currentBalance === 'number' &&
      amount > currentBalance
    ) {
      this.balanceError.set('Debito nao pode deixar saldo negativo.');
      return;
    }

    this.adjustingBalance.set(true);
    this.balanceError.set(null);
    this.balanceSuccessMessage.set(null);

    this.adminConsoleApi
      .createBalanceAdjustment(currentUser.id, {
        transaction_type: values.transaction_type,
        amount_cents: amount,
        reason: values.reason.trim(),
      })
      .pipe(finalize(() => this.adjustingBalance.set(false)))
      .subscribe({
        next: (response) => {
          this.latestAdjustment.set(response.data.transaction);
          this.user.update((user) =>
            user
              ? {
                  ...user,
                  wallet: user.wallet
                    ? {
                        ...user.wallet,
                        current_balance_cents: response.data.current_balance_cents,
                      }
                    : user.wallet,
                }
              : user,
          );
          this.adjustmentForm.reset({
            transaction_type: 'credit',
            amount_cents: 0,
            reason: '',
          });
          this.balanceSuccessMessage.set('Ajuste de saldo aplicado com sucesso.');
        },
        error: (error: { error?: { error?: string } }) => {
          this.balanceError.set(this.mapBalanceError(error?.error?.error));
        },
      });
  }

  private loadUser(): void {
    const userId = this.route.snapshot.paramMap.get('id');
    if (!userId) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.notFound.set(false);
    this.errorMessage.set(null);
    this.updateError.set(null);
    this.balanceError.set(null);
    this.updateSuccessMessage.set(null);
    this.balanceSuccessMessage.set(null);
    this.latestAdjustment.set(null);

    this.adminConsoleApi.getUserById(userId).subscribe({
      next: (response) => {
        this.user.set(response.data);
        this.patchUserForm(response.data);
        this.loading.set(false);
      },
      error: (error: { status?: number; error?: { error?: string } }) => {
        this.user.set(null);
        this.loading.set(false);
        if (error.status === 404 || error.error?.error === 'nao encontrado') {
          this.notFound.set(true);
          return;
        }
        this.errorMessage.set(this.mapLoadError(error?.error?.error));
      },
    });
  }

  private mapLoadError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }

    return 'Nao foi possivel carregar o detalhe do usuario.';
  }

  private mapMutationError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }
    if (errorCode === 'nao encontrado') {
      return 'Usuario nao encontrado.';
    }
    if (errorCode === 'payload invalido') {
      return 'Nao foi possivel desativar o usuario devido a dados invalidos.';
    }

    return 'Nao foi possivel desativar o usuario no momento.';
  }

  private mapBalanceError(errorCode?: string): string {
    if (errorCode === 'token invalido') {
      return 'Sessao administrativa invalida. Faca login novamente.';
    }
    if (errorCode === 'nao encontrado') {
      return 'Usuario nao encontrado.';
    }
    if (errorCode === 'payload invalido') {
      return 'Ajuste invalido. Revise tipo, valor, motivo e status do usuario.';
    }

    return 'Nao foi possivel aplicar o ajuste de saldo.';
  }

  private patchUserForm(user: AdminUserDetail): void {
    this.userForm.reset({
      email: user.email,
      active: user.active,
      verification_status: user.verification_status,
      name: user.profile?.name ?? '',
      address: user.profile?.address ?? '',
    });
  }
}
