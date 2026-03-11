import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiConfigService } from '../../core/config/api-config.service';
import { AdminConsoleApiService } from './admin-console-api.service';

describe('AdminConsoleApiService', () => {
  let service: AdminConsoleApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AdminConsoleApiService,
        ApiConfigService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(AdminConsoleApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call GET /admin/users', () => {
    service.listUsers().subscribe((response) => {
      expect(response.data.users.length).toBe(1);
    });

    const request = httpMock.expectOne('http://localhost:3000/admin/users');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        users: [
          {
            id: 'user-1',
            email: 'user@example.com',
            active: true,
            verification_status: 'unverified',
            created_at: '2026-03-10T06:00:00.000Z',
            updated_at: '2026-03-10T06:00:00.000Z',
          },
        ],
      },
    });
  });

  it('should normalize GET /admin/users/:id when backend wraps user inside data.user', () => {
    service.getUserById('user-1').subscribe((response) => {
      expect(response.data.id).toBe('user-1');
      expect(response.data.profile?.name).toBe('Mauricio');
      expect(response.data.wallet?.current_balance_cents).toBe(2500);
    });

    const request = httpMock.expectOne('http://localhost:3000/admin/users/user-1');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        user: {
          id: 'user-1',
          email: 'user@example.com',
          active: true,
          verification_status: 'verified',
          profile: {
            name: 'Mauricio',
            address: 'Rua A',
          },
          wallet: {
            id: 'wallet-1',
            current_balance_cents: 2500,
            updated_at: '2026-03-10T06:00:00.000Z',
          },
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      },
    });
  });

  it('should call PATCH /admin/users/:id for admin update', () => {
    service
      .updateUser('user-1', {
        email: 'updated@example.com',
        active: true,
        verification_status: 'verified',
        name: 'Novo Nome',
        address: 'Rua B',
      })
      .subscribe();

    const request = httpMock.expectOne('http://localhost:3000/admin/users/user-1');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({
      email: 'updated@example.com',
      active: true,
      verification_status: 'verified',
      name: 'Novo Nome',
      address: 'Rua B',
    });
    request.flush({
      data: {
        id: 'user-1',
        email: 'updated@example.com',
        active: true,
        verification_status: 'verified',
        profile: { name: 'Novo Nome', address: 'Rua B' },
        wallet: {
          id: 'wallet-1',
          current_balance_cents: 2500,
          updated_at: '2026-03-10T06:00:00.000Z',
        },
        created_at: '2026-03-10T06:00:00.000Z',
        updated_at: '2026-03-10T06:00:00.000Z',
      },
    });
  });

  it('should call POST /admin/users/:id/balance-adjustments', () => {
    service
      .createBalanceAdjustment('user-1', {
        transaction_type: 'credit',
        amount_cents: 2500,
        reason: 'Ajuste manual',
      })
      .subscribe((response) => {
        expect(response.data.current_balance_cents).toBe(2500);
        expect(response.data.transaction.reference_type).toBe('admin_adjustment');
      });

    const request = httpMock.expectOne(
      'http://localhost:3000/admin/users/user-1/balance-adjustments',
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      transaction_type: 'credit',
      amount_cents: 2500,
      reason: 'Ajuste manual',
    });
    request.flush({
      data: {
        user_id: 'user-1',
        current_balance_cents: 2500,
        transaction: {
          id: 'tx-1',
          transaction_type: 'credit',
          amount_cents: 2500,
          balance_after_cents: 2500,
          reference_type: 'admin_adjustment',
          reference_id: 'ref-1',
          metadata: {
            source: 'admin_adjustment',
            reason: 'Ajuste manual',
            note: 'admin:admin@example.com',
          },
          created_at: '2026-03-10T23:00:00.000Z',
        },
      },
    });
  });

  it('should call PATCH /admin/users/:id/deactivate with empty payload', () => {
    service.deactivateUser('user-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/admin/users/user-1/deactivate');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({});
    request.flush({ data: { id: 'user-1', active: false } });
  });

  it('should call GET /admin/dashboard', () => {
    service.getDashboardSnapshot().subscribe((response) => {
      expect(response.data.window_days).toBe(30);
      expect(response.data.total_users).toBe(120);
    });

    const request = httpMock.expectOne('http://localhost:3000/admin/dashboard');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        window_days: 30,
        starts_at: '2026-02-09T12:00:00Z',
        ends_at: '2026-03-11T12:00:00Z',
        total_users: 120,
        active_users: 115,
        total_orders: 48,
        orders_by_status: {
          paid: 10,
          in_separation: 4,
          confirmed: 6,
          delivered: 20,
          contested: 2,
          refunded: 1,
          canceled: 5,
        },
        gross_volume_cents: 987650,
      },
    });
  });

  it('should call GET /admin/orders', () => {
    service.listOrders().subscribe((response) => {
      expect(response.data.orders.length).toBe(1);
    });

    const request = httpMock.expectOne('http://localhost:3000/admin/orders');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        orders: [
          {
            id: 'order-1',
            status: 'paid',
            actor_role: 'admin',
            available_actions: {
              can_advance: false,
              can_approve_contest: false,
              can_cancel: false,
              can_refund: false,
              can_deliver: false,
              can_contest: false,
              can_rate: false,
            },
          },
        ],
      },
    });
  });

  it('should normalize GET /admin/orders/:id when backend wraps order inside data.order', () => {
    service.getOrderById('order-1').subscribe((response) => {
      expect(response.data.id).toBe('order-1');
      expect(response.data.items.length).toBe(1);
    });

    const request = httpMock.expectOne('http://localhost:3000/admin/orders/order-1');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        order: {
          id: 'order-1',
          buyer_id: 'buyer-1',
          seller_id: 'seller-1',
          status: 'delivered',
          actor_role: 'admin',
          available_actions: {
            can_advance: false,
            can_approve_contest: false,
            can_cancel: false,
            can_refund: false,
            can_deliver: false,
            can_contest: false,
            can_rate: false,
          },
          items: [
            {
              id: 'item-1',
              product_id: 'prod-1',
              product_title: 'Produto 1',
              quantity: 2,
              unit_price_cents: 5000,
              line_subtotal_cents: 10000,
              available_actions: { can_rate: false },
            },
          ],
          transitions: [],
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      },
    });
  });

  it('should call GET /admin/products', () => {
    service.listProducts().subscribe((response) => {
      expect(response.data.products.length).toBe(1);
    });

    const request = httpMock.expectOne('http://localhost:3000/admin/products');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        products: [
          {
            id: 'prod-1',
            title: 'Produto 1',
            description: 'Descricao',
            price: '19.90',
            stock_quantity: 4,
            active: true,
            deleted_at: null,
            seller_id: 'seller-1',
          },
        ],
      },
    });
  });

  it('should call PATCH /admin/products/:id/soft_delete with empty payload', () => {
    service.softDeleteProduct('prod-1').subscribe();

    const request = httpMock.expectOne('http://localhost:3000/admin/products/prod-1/soft_delete');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({});
    request.flush({
      data: { id: 'prod-1', deleted_at: '2026-03-10T06:00:00.000Z' },
    });
  });

  it('should normalize GET /admin/products/:id when backend wraps product inside data.product', () => {
    service.getProductById('prod-1').subscribe((response) => {
      expect(response.data.id).toBe('prod-1');
      expect(response.data.created_at).toBe('2026-03-10T06:00:00.000Z');
    });

    const request = httpMock.expectOne('http://localhost:3000/admin/products/prod-1');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        product: {
          id: 'prod-1',
          title: 'Produto 1',
          description: 'Descricao',
          price: '19.90',
          stock_quantity: 4,
          active: true,
          deleted_at: null,
          seller_id: 'seller-1',
          created_at: '2026-03-10T06:00:00.000Z',
          updated_at: '2026-03-10T06:00:00.000Z',
        },
      },
    });
  });
});
