import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { ProfilePageComponent } from './features/profile/profile.page';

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
});
