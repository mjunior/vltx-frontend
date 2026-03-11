import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminProductsPageComponent } from './admin-products.page';

describe('AdminProductsPageComponent', () => {
  let adminConsoleApiSpy: jasmine.SpyObj<AdminConsoleApiService>;

  beforeEach(async () => {
    adminConsoleApiSpy = jasmine.createSpyObj<AdminConsoleApiService>('AdminConsoleApiService', [
      'listProducts',
      'softDeleteProduct',
    ]);

    await TestBed.configureTestingModule({
      imports: [AdminProductsPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminConsoleApiService, useValue: adminConsoleApiSpy },
      ],
    }).compileComponents();
  });

  it('should load products and soft delete one item', () => {
    adminConsoleApiSpy.listProducts.and.returnValue(
      of({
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
      }),
    );
    adminConsoleApiSpy.softDeleteProduct.and.returnValue(
      of({ data: { id: 'prod-1', deleted_at: '2026-03-10T06:00:00.000Z' } }),
    );
    spyOn(window, 'confirm').and.returnValue(true);

    const fixture = TestBed.createComponent(AdminProductsPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.softDeleteProduct('prod-1');

    expect(adminConsoleApiSpy.softDeleteProduct).toHaveBeenCalledWith('prod-1');
    expect(fixture.componentInstance.products()[0].deleted_at).toBe('2026-03-10T06:00:00.000Z');
  });

  it('should show mapped mutation error', () => {
    adminConsoleApiSpy.listProducts.and.returnValue(
      of({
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
      }),
    );
    adminConsoleApiSpy.softDeleteProduct.and.returnValue(
      throwError(() => ({ error: { error: 'nao encontrado' } })),
    );
    spyOn(window, 'confirm').and.returnValue(true);

    const fixture = TestBed.createComponent(AdminProductsPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.softDeleteProduct('prod-1');

    expect(fixture.componentInstance.mutationError()).toContain('Anuncio nao encontrado');
  });
});
