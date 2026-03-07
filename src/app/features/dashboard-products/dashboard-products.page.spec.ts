import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { ProductApiService } from '../../core/services/product-api.service';
import { DashboardProductsPageComponent } from './dashboard-products.page';

describe('DashboardProductsPageComponent', () => {
  let fixture: ComponentFixture<DashboardProductsPageComponent>;
  let component: DashboardProductsPageComponent;
  let matDialogSpy: jasmine.SpyObj<MatDialog>;
  let productApiSpy: jasmine.SpyObj<ProductApiService>;

  beforeEach(async () => {
    matDialogSpy = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    productApiSpy = jasmine.createSpyObj<ProductApiService>('ProductApiService', [
      'listProducts',
      'deactivateProduct',
      'deleteProduct'
    ]);
    productApiSpy.listProducts.and.returnValue(
      of({
        data: [
          {
            id: 'uuid-1',
            title: 'Produto API',
            description: 'Descricao',
            price: '1999.00',
            stock_quantity: 10,
            active: true
          }
        ],
        meta: { total: 1 }
      })
    );

    await TestBed.configureTestingModule({
      imports: [DashboardProductsPageComponent],
      providers: [
        { provide: MatDialog, useValue: matDialogSpy },
        { provide: ProductApiService, useValue: productApiSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardProductsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load products from api on init', () => {
    expect(productApiSpy.listProducts).toHaveBeenCalled();
    expect(component.products()[0]).toEqual(
      jasmine.objectContaining({
        id: 'uuid-1',
        title: 'Produto API'
      })
    );
  });

  it('should render Novo Produto button on the header', () => {
    const host = fixture.nativeElement as HTMLElement;
    const button = Array.from(host.querySelectorAll('button')).find((el) => el.textContent?.includes('Novo Produto'));

    expect(button).toBeDefined();
  });

  it('should open create dialog with create mode when clicking Novo Produto', () => {
    matDialogSpy.open.and.returnValue({ afterClosed: () => of(undefined) } as never);

    component.openNewProductModal();

    expect(matDialogSpy.open).toHaveBeenCalled();
    const dialogConfig = matDialogSpy.open.calls.mostRecent().args[1] as { data?: { mode?: string } };
    expect(dialogConfig.data?.mode).toBe('create');
  });

  it('should insert created product at the top after create dialog success', () => {
    matDialogSpy.open.and.returnValue({
      afterClosed: () =>
        of({
          id: 'uuid-new-product',
          title: 'Produto novo',
          description: 'Desc',
          price: '1234.50',
          stock_quantity: 2,
          active: true
        })
    } as never);

    component.openNewProductModal();

    expect(component.products()[0]).toEqual(
      jasmine.objectContaining({
        id: 'uuid-new-product',
        title: 'Produto novo',
        statusLabel: 'ESTOQUE BAIXO'
      })
    );
  });

  it('should call deactivate endpoint after confirmation', () => {
    matDialogSpy.open.and.returnValue({ afterClosed: () => of(true) } as never);
    productApiSpy.deactivateProduct.and.returnValue(
      of({
        data: {
          id: 'uuid-1',
          title: 'Produto API',
          description: 'Descricao',
          price: '1999.00',
          stock_quantity: 10,
          active: false
        }
      })
    );

    component.deactivateProduct('uuid-1');

    expect(productApiSpy.deactivateProduct).toHaveBeenCalledWith('uuid-1');
    expect(component.products()[0].statusLabel).toBe('PAUSADO');
  });

  it('should call delete endpoint after confirmation and remove item', () => {
    matDialogSpy.open.and.returnValue({ afterClosed: () => of(true) } as never);
    productApiSpy.deleteProduct.and.returnValue(of(void 0));

    component.deleteProduct('uuid-1');

    expect(productApiSpy.deleteProduct).toHaveBeenCalledWith('uuid-1');
    expect(component.products().length).toBe(0);
  });

  it('should map mutation error 404', () => {
    matDialogSpy.open.and.returnValue({ afterClosed: () => of(true) } as never);
    productApiSpy.deleteProduct.and.returnValue(throwError(() => ({ error: { error: 'nao encontrado' } })));

    component.deleteProduct('uuid-1');

    expect(component.mutationError()).toBe('Produto não encontrado ou não pertence ao vendedor atual.');
  });
});
