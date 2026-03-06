import { Routes } from '@angular/router';
import { authChildGuard, authGuard } from './core/guards/auth.guard';
import { loginRedirectGuard } from './core/guards/login-redirect.guard';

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
    children: [
      {
        path: '',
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
        loadComponent: () =>
          import('./features/dashboard-home/dashboard-home.page').then((m) => m.DashboardHomePageComponent)
      }
    ]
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
