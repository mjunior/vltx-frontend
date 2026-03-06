import { Routes } from '@angular/router';
import { authChildGuard, authGuard } from './core/guards/auth.guard';
import { loginRedirectGuard } from './core/guards/login-redirect.guard';

const dashboardChildren: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home'
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./features/dashboard-home/dashboard-home.page').then((m) => m.DashboardHomePageComponent)
  },
  {
    path: 'overview',
    loadComponent: () =>
      import('./features/dashboard-home/dashboard-home.page').then((m) => m.DashboardHomePageComponent)
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile.page').then((m) => m.ProfilePageComponent)
  },
  {
    path: 'products',
    data: {
      title: 'Cadastro de Produtos',
      description: 'Area para gerenciar anuncios, estoque e publicacao de novos produtos.'
    },
    loadComponent: () =>
      import('./features/dashboard-placeholder/dashboard-placeholder.page').then((m) => m.DashboardPlaceholderPageComponent)
  },
  {
    path: 'orders',
    data: {
      title: 'Minhas Compras',
      description: 'Acompanhe status de pedidos, historico e comprovantes em um unico painel.'
    },
    loadComponent: () =>
      import('./features/dashboard-placeholder/dashboard-placeholder.page').then((m) => m.DashboardPlaceholderPageComponent)
  },
  {
    path: 'wallet',
    data: {
      title: 'Carteira',
      description: 'Visualize saldo, transferencias e transacoes da sua conta.'
    },
    loadComponent: () =>
      import('./features/dashboard-placeholder/dashboard-placeholder.page').then((m) => m.DashboardPlaceholderPageComponent)
  },
  {
    path: 'reports',
    data: {
      title: 'Relatorios',
      description: 'Consulte indicadores de desempenho e metricas de vendas.'
    },
    loadComponent: () =>
      import('./features/dashboard-placeholder/dashboard-placeholder.page').then((m) => m.DashboardPlaceholderPageComponent)
  },
  {
    path: 'settings',
    data: {
      title: 'Configuracoes',
      description: 'Defina preferencias de notificacoes, seguranca e experiencia da conta.'
    },
    loadComponent: () =>
      import('./features/dashboard-placeholder/dashboard-placeholder.page').then((m) => m.DashboardPlaceholderPageComponent)
  }
];

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePageComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    loadComponent: () =>
      import('./shared/layouts/dashboard-layout/dashboard-layout.component').then((m) => m.DashboardLayoutComponent),
    children: dashboardChildren
  },
  {
    path: 'dashboards',
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    loadComponent: () =>
      import('./shared/layouts/dashboard-layout/dashboard-layout.component').then((m) => m.DashboardLayoutComponent),
    children: dashboardChildren
  },
  {
    path: 'login',
    canActivate: [loginRedirectGuard],
    loadComponent: () => import('./features/login/login.page').then((m) => m.LoginPageComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
