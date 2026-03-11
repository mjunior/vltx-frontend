import { adminRoutes } from './admin.routes';
import { AdminOrderDetailPageComponent } from './pages/admin-order-detail/admin-order-detail.page';
import { AdminOrdersPageComponent } from './pages/admin-orders/admin-orders.page';
import { AdminProductDetailPageComponent } from './pages/admin-product-detail/admin-product-detail.page';
import { AdminProductsPageComponent } from './pages/admin-products/admin-products.page';
import { AdminUserDetailPageComponent } from './pages/admin-user-detail/admin-user-detail.page';
import { AdminUsersPageComponent } from './pages/admin-users/admin-users.page';

describe('adminRoutes', () => {
  it('should configure users list and detail routes', async () => {
    const shellRoute = adminRoutes.find((route) => route.path === '');
    const usersRoute = shellRoute?.children?.find((route) => route.path === 'users');
    const userDetailRoute = shellRoute?.children?.find((route) => route.path === 'users/:id');

    expect(usersRoute).toBeDefined();
    expect(userDetailRoute).toBeDefined();
    expect(await usersRoute?.loadComponent?.()).toBe(AdminUsersPageComponent);
    expect(await userDetailRoute?.loadComponent?.()).toBe(AdminUserDetailPageComponent);
  });

  it('should configure orders routes', async () => {
    const shellRoute = adminRoutes.find((route) => route.path === '');
    const ordersRoute = shellRoute?.children?.find((route) => route.path === 'orders');
    const orderDetailRoute = shellRoute?.children?.find((route) => route.path === 'orders/:id');

    expect(ordersRoute).toBeDefined();
    expect(orderDetailRoute).toBeDefined();
    expect(await ordersRoute?.loadComponent?.()).toBe(AdminOrdersPageComponent);
    expect(await orderDetailRoute?.loadComponent?.()).toBe(AdminOrderDetailPageComponent);
  });

  it('should configure products list and detail routes', async () => {
    const shellRoute = adminRoutes.find((route) => route.path === '');
    const productsRoute = shellRoute?.children?.find((route) => route.path === 'products');
    const productDetailRoute = shellRoute?.children?.find((route) => route.path === 'products/:id');

    expect(productsRoute).toBeDefined();
    expect(productDetailRoute).toBeDefined();
    expect(await productsRoute?.loadComponent?.()).toBe(AdminProductsPageComponent);
    expect(await productDetailRoute?.loadComponent?.()).toBe(AdminProductDetailPageComponent);
  });
});
