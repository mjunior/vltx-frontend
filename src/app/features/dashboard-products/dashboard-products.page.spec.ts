import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { DashboardProductsPageComponent } from './dashboard-products.page';

describe('DashboardProductsPageComponent', () => {
  let fixture: ComponentFixture<DashboardProductsPageComponent>;
  let component: DashboardProductsPageComponent;
  let matDialogSpy: jasmine.SpyObj<MatDialog>;

  beforeEach(async () => {
    matDialogSpy = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      imports: [DashboardProductsPageComponent],
      providers: [{ provide: MatDialog, useValue: matDialogSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardProductsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render Novo Produto button on the header', () => {
    const host = fixture.nativeElement as HTMLElement;
    const button = Array.from(host.querySelectorAll('button')).find((el) => el.textContent?.includes('Novo Produto'));

    expect(button).toBeDefined();
  });

  it('should open dialog when clicking Novo Produto', () => {
    matDialogSpy.open.and.returnValue({ afterClosed: () => of(undefined) } as never);

    component.openNewProductModal();

    expect(matDialogSpy.open).toHaveBeenCalled();
  });

  it('should insert created product at the top after dialog success', () => {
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
});
