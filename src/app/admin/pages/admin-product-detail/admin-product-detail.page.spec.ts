import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminConsoleApiService } from '../../domain/admin-console-api.service';
import { AdminProductDetailPageComponent } from './admin-product-detail.page';

describe('AdminProductDetailPageComponent', () => {
  let adminConsoleApiSpy: jasmine.SpyObj<AdminConsoleApiService>;

  beforeEach(async () => {
    adminConsoleApiSpy = jasmine.createSpyObj<AdminConsoleApiService>('AdminConsoleApiService', [
      'getProductById',
      'softDeleteProduct',
    ]);

    await TestBed.configureTestingModule({
      imports: [AdminProductDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminConsoleApiService, useValue: adminConsoleApiSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'prod-1' }),
            },
          },
        },
      ],
    }).compileComponents();
  });

  it('should load product detail and soft delete', () => {
    adminConsoleApiSpy.getProductById.and.returnValue(
      of({
        data: {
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
      }),
    );
    adminConsoleApiSpy.softDeleteProduct.and.returnValue(
      of({ data: { id: 'prod-1', deleted_at: '2026-03-10T08:00:00.000Z' } }),
    );
    spyOn(window, 'confirm').and.returnValue(true);

    const fixture = TestBed.createComponent(AdminProductDetailPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.softDeleteProduct();

    expect(adminConsoleApiSpy.softDeleteProduct).toHaveBeenCalledWith('prod-1');
    expect(fixture.componentInstance.product()?.deleted_at).toBe('2026-03-10T08:00:00.000Z');
  });
});
