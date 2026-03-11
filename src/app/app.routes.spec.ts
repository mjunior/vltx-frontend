import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { ProfilePageComponent } from './features/profile/profile.page';
import { ProductDetailPageComponent } from './features/product-detail/product-detail.page';
import { DashboardOrdersPageComponent } from './features/dashboard-orders/dashboard-orders.page';
import { OrderDetailPageComponent } from './features/order-detail/order-detail.page';

describe('App routes', () => {
  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient()]
    });
  });

  it('should render home page at /', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement?.textContent).toContain('COMPRE');
  });

  it('should render login page at /login', async () => {
    const harness = await RouterTestingHarness.create('/login');
    expect(harness.routeNativeElement?.textContent).toContain('Entrar');
    expect(harness.routeNativeElement?.textContent).toContain('Criar Conta');
  });

  it('should redirect unknown routes to /', async () => {
    const harness = await RouterTestingHarness.create('/rota-inexistente');
    const router = TestBed.inject(Router);

    expect(router.url).toBe('/');
    expect(harness.routeNativeElement?.textContent).toContain('COMPRE');
  });

  it('should configure /dashboard/profile to load ProfilePageComponent', async () => {
    const dashboardRoute = routes.find((route) => route.path === 'dashboard');
    const profileRoute = dashboardRoute?.children?.find((route) => route.path === 'profile');

    expect(profileRoute).toBeDefined();
    expect(profileRoute?.loadComponent).toBeDefined();

    const loadedComponent = await profileRoute?.loadComponent?.();

    expect(loadedComponent).toBe(ProfilePageComponent);
  });

  it('should configure /product/:id to load ProductDetailPageComponent', async () => {
    const productRoute = routes.find((route) => route.path === 'product/:id');

    expect(productRoute).toBeDefined();
    expect(productRoute?.loadComponent).toBeDefined();

    const loadedComponent = await productRoute?.loadComponent?.();

    expect(loadedComponent).toBe(ProductDetailPageComponent);
  });

  it('should configure /admin with canMatch before lazy loading', () => {
    const adminRoute = routes.find((route) => route.path === 'admin');

    expect(adminRoute).toBeDefined();
    expect(adminRoute?.canMatch?.length).toBeGreaterThan(0);
    expect(adminRoute?.loadChildren).toBeDefined();
  });

  it('should configure buyer orders route with buyer role metadata', async () => {
    const dashboardRoute = routes.find((route) => route.path === 'dashboard');
    const ordersRoute = dashboardRoute?.children?.find((route) => route.path === 'orders');

    expect(ordersRoute).toBeDefined();
    expect(ordersRoute?.data?.['role']).toBe('buyer');

    const loadedComponent = await ordersRoute?.loadComponent?.();
    expect(loadedComponent).toBe(DashboardOrdersPageComponent);
  });

  it('should configure sales route with seller role metadata', async () => {
    const dashboardRoute = routes.find((route) => route.path === 'dashboard');
    const salesRoute = dashboardRoute?.children?.find((route) => route.path === 'sales');

    expect(salesRoute).toBeDefined();
    expect(salesRoute?.data?.['role']).toBe('seller');

    const loadedComponent = await salesRoute?.loadComponent?.();
    expect(loadedComponent).toBe(DashboardOrdersPageComponent);
  });

  it('should configure seller order detail route', async () => {
    const dashboardRoute = routes.find((route) => route.path === 'dashboard');
    const salesDetailRoute = dashboardRoute?.children?.find((route) => route.path === 'sales/:id');

    expect(salesDetailRoute).toBeDefined();
    expect(salesDetailRoute?.data?.['role']).toBe('seller');

    const loadedComponent = await salesDetailRoute?.loadComponent?.();
    expect(loadedComponent).toBe(OrderDetailPageComponent);
  });
});
