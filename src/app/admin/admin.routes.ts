import { Routes } from '@angular/router';
import { adminAuthChildGuard, adminAuthGuard } from './guards/admin-auth.guard';
import { adminLoginRedirectGuard } from './guards/admin-login-redirect.guard';

export const adminRoutes: Routes = [
  {
    path: 'login',
    canActivate: [adminLoginRedirectGuard],
    loadComponent: () =>
      import('./pages/admin-login/admin-login.page').then((m) => m.AdminLoginPageComponent),
  },
  {
    path: '',
    canActivate: [adminAuthGuard],
    canActivateChild: [adminAuthChildGuard],
    loadComponent: () =>
      import('./layouts/admin-shell/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'overview',
      },
      {
        path: 'overview',
        loadComponent: () =>
          import('./pages/admin-overview/admin-overview.page').then(
            (m) => m.AdminOverviewPageComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./pages/admin-users/admin-users.page').then((m) => m.AdminUsersPageComponent),
      },
      {
        path: 'users/:id',
        loadComponent: () =>
          import('./pages/admin-user-detail/admin-user-detail.page').then(
            (m) => m.AdminUserDetailPageComponent,
          ),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./pages/admin-orders/admin-orders.page').then((m) => m.AdminOrdersPageComponent),
      },
      {
        path: 'orders/:id',
        loadComponent: () =>
          import('./pages/admin-order-detail/admin-order-detail.page').then(
            (m) => m.AdminOrderDetailPageComponent,
          ),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./pages/admin-products/admin-products.page').then(
            (m) => m.AdminProductsPageComponent,
          ),
      },
      {
        path: 'products/:id',
        loadComponent: () =>
          import('./pages/admin-product-detail/admin-product-detail.page').then(
            (m) => m.AdminProductDetailPageComponent,
          ),
      },
      {
        path: 'verifications',
        loadComponent: () =>
          import('./pages/admin-verifications/admin-verifications.page').then(
            (m) => m.AdminVerificationsPageComponent,
          ),
      },
      {
        path: 'reports',
        data: {
          eyebrow: 'Reports module',
          title: 'Relatórios administrativos',
          description:
            'Area destinada a consolidar KPIs, tendencias de operacao e alertas de risco do painel.',
        },
        loadComponent: () =>
          import('./pages/admin-placeholder/admin-placeholder.page').then(
            (m) => m.AdminPlaceholderPageComponent,
          ),
      },
      {
        path: 'settings',
        data: {
          eyebrow: 'Settings module',
          title: 'Configurações do console',
          description:
            'Area para preferencias do painel, regras de operacao e configuracoes de governanca.',
        },
        loadComponent: () =>
          import('./pages/admin-placeholder/admin-placeholder.page').then(
            (m) => m.AdminPlaceholderPageComponent,
          ),
      },
    ],
  },
];
