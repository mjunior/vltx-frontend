import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePageComponent)
  },
  {
    path: 'dashboard',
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
    loadComponent: () => import('./features/login/login.page').then((m) => m.LoginPageComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
