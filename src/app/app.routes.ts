import { Routes } from '@angular/router';
import { authChildGuard, authGuard } from './core/guards/auth.guard';
import { loginRedirectGuard } from './core/guards/login-redirect.guard';
import { adminEntryCanMatch } from './admin/guards/admin-entry-match.guard';

const dashboardChildren: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./features/dashboard-home/dashboard-home.page').then(
        (m) => m.DashboardHomePageComponent,
      ),
  },
  {
    path: 'overview',
    loadComponent: () =>
      import('./features/dashboard-home/dashboard-home.page').then(
        (m) => m.DashboardHomePageComponent,
      ),
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./features/profile/profile.page').then((m) => m.ProfilePageComponent),
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./features/dashboard-products/dashboard-products.page').then(
        (m) => m.DashboardProductsPageComponent,
      ),
  },
  {
    path: 'orders',
    data: {
      role: 'buyer',
    },
    loadComponent: () =>
      import('./features/dashboard-orders/dashboard-orders.page').then(
        (m) => m.DashboardOrdersPageComponent,
      ),
  },
  {
    path: 'orders/:id',
    data: {
      role: 'buyer',
    },
    loadComponent: () =>
      import('./features/order-detail/order-detail.page').then((m) => m.OrderDetailPageComponent),
  },
  {
    path: 'sales',
    data: {
      role: 'seller',
    },
    loadComponent: () =>
      import('./features/dashboard-orders/dashboard-orders.page').then(
        (m) => m.DashboardOrdersPageComponent,
      ),
  },
  {
    path: 'sales/:id',
    data: {
      role: 'seller',
    },
    loadComponent: () =>
      import('./features/order-detail/order-detail.page').then((m) => m.OrderDetailPageComponent),
  },
  {
    path: 'wallet',
    loadComponent: () =>
      import('./features/dashboard-wallet/dashboard-wallet.page').then(
        (m) => m.DashboardWalletPageComponent,
      ),
  },
  {
    path: 'reports',
    data: {
      title: 'Relatorios',
      description: 'Consulte indicadores de desempenho e metricas de vendas.',
    },
    loadComponent: () =>
      import('./features/dashboard-placeholder/dashboard-placeholder.page').then(
        (m) => m.DashboardPlaceholderPageComponent,
      ),
  },
  {
    path: 'settings',
    data: {
      title: 'Configuracoes',
      description: 'Defina preferencias de notificacoes, seguranca e experiencia da conta.',
    },
    loadComponent: () =>
      import('./features/dashboard-placeholder/dashboard-placeholder.page').then(
        (m) => m.DashboardPlaceholderPageComponent,
      ),
  },
];

export const routes: Routes = [
  {
    path: 'admin',
    canMatch: [adminEntryCanMatch],
    loadChildren: () => import('./admin/admin.routes').then((m) => m.adminRoutes),
  },
  {
    path: '',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePageComponent),
  },
  {
    path: 'product/:id',
    loadComponent: () =>
      import('./features/product-detail/product-detail.page').then(
        (m) => m.ProductDetailPageComponent,
      ),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    loadComponent: () =>
      import('./shared/layouts/dashboard-layout/dashboard-layout.component').then(
        (m) => m.DashboardLayoutComponent,
      ),
    children: dashboardChildren,
  },
  {
    path: 'dashboards',
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    loadComponent: () =>
      import('./shared/layouts/dashboard-layout/dashboard-layout.component').then(
        (m) => m.DashboardLayoutComponent,
      ),
    children: dashboardChildren,
  },
  {
    path: 'login',
    canActivate: [loginRedirectGuard],
    loadComponent: () => import('./features/login/login.page').then((m) => m.LoginPageComponent),
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/reset-password/reset-password.page').then(
        (m) => m.ResetPasswordPageComponent,
      ),
  },
  {
    path: 'reset-confirmation',
    loadComponent: () =>
      import('./features/reset-confirmation/reset-confirmation.page').then(
        (m) => m.ResetConfirmationPageComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
