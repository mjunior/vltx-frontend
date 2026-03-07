import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Subject, throwError } from 'rxjs';
import { ProductApiService, ProductResponse } from '../../../core/services/product-api.service';
import { NewProductDialogComponent } from './new-product-dialog.component';

describe('NewProductDialogComponent', () => {
  let fixture: ComponentFixture<NewProductDialogComponent>;
  let component: NewProductDialogComponent;
  let productApiSpy: jasmine.SpyObj<ProductApiService>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<NewProductDialogComponent>>;

  beforeEach(async () => {
    productApiSpy = jasmine.createSpyObj<ProductApiService>('ProductApiService', ['createProduct', 'updateProduct']);
    dialogRefSpy = jasmine.createSpyObj<MatDialogRef<NewProductDialogComponent>>('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [NewProductDialogComponent],
      providers: [
        { provide: ProductApiService, useValue: productApiSpy },
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: null }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NewProductDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render required form fields', () => {
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('input[formControlName="title"]')).not.toBeNull();
    expect(host.querySelector('textarea[formControlName="description"]')).not.toBeNull();
    expect(host.querySelector('input[formControlName="price"]')).not.toBeNull();
    expect(host.querySelector('input[formControlName="stock_quantity"]')).not.toBeNull();
  });

  it('should block submit when form is invalid', () => {
    component.form.setValue({
      title: '',
      description: '',
      price: 0,
      stock_quantity: -1
    });

    component.onSubmit();

    expect(productApiSpy.createProduct).not.toHaveBeenCalled();
  });

  it('should submit with normalized payload', () => {
    const pending$ = new Subject<ProductResponse>();
    productApiSpy.createProduct.and.returnValue(pending$);

    component.form.setValue({
      title: '  Produto X ',
      description: '  Descricao de teste ',
      price: 1234.5,
      stock_quantity: 3.8
    });
    component.onSubmit();

    expect(productApiSpy.createProduct).toHaveBeenCalledWith({
      product: {
        title: 'Produto X',
        description: 'Descricao de teste',
        price: '1234.50',
        stock_quantity: 3
      }
    });
  });

  it('should close modal with created product on success', () => {
    productApiSpy.createProduct.and.returnValue(
      new Subject<ProductResponse>().asObservable()
    );
    const response$ = new Subject<ProductResponse>();
    productApiSpy.createProduct.and.returnValue(response$);

    component.form.setValue({
      title: 'Produto',
      description: 'Descricao',
      price: 50,
      stock_quantity: 2
    });
    component.onSubmit();

    response$.next({
      data: {
        id: 'uuid-product',
        title: 'Produto',
        description: 'Descricao',
        price: '50.00',
        stock_quantity: 2,
        active: true
      }
    });
    response$.complete();

    expect(dialogRefSpy.close).toHaveBeenCalledWith(
      jasmine.objectContaining({
        id: 'uuid-product'
      })
    );
  });

  it('should map payload invalido error', () => {
    productApiSpy.createProduct.and.returnValue(throwError(() => ({ error: { error: 'payload invalido' } })));

    component.form.setValue({
      title: 'Produto',
      description: 'Descricao',
      price: 10,
      stock_quantity: 1
    });
    component.onSubmit();

    expect(component.errorMessage()).toBe('Dados inválidos para cadastro de produto.');
  });

  it('should map network error', () => {
    productApiSpy.createProduct.and.returnValue(throwError(() => ({})));

    component.form.setValue({
      title: 'Produto',
      description: 'Descricao',
      price: 10,
      stock_quantity: 1
    });
    component.onSubmit();

    expect(component.errorMessage()).toBe('Erro de conexão com o servidor.');
  });

  it('should keep submit button disabled while submitting', () => {
    const pending$ = new Subject<ProductResponse>();
    productApiSpy.createProduct.and.returnValue(pending$);

    component.form.setValue({
      title: 'Produto',
      description: 'Descricao',
      price: 10,
      stock_quantity: 1
    });
    component.onSubmit();
    fixture.detectChanges();

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector('button[type="submit"]') as HTMLButtonElement;

    expect(component.submitting()).toBeTrue();
    expect(submitButton.disabled).toBeTrue();

    pending$.complete();
    fixture.detectChanges();

    expect(component.submitting()).toBeFalse();
  });

  it('should submit update when in edit mode', async () => {
    TestBed.resetTestingModule();

    productApiSpy = jasmine.createSpyObj<ProductApiService>('ProductApiService', ['createProduct', 'updateProduct']);
    dialogRefSpy = jasmine.createSpyObj<MatDialogRef<NewProductDialogComponent>>('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [NewProductDialogComponent],
      providers: [
        { provide: ProductApiService, useValue: productApiSpy },
        { provide: MatDialogRef, useValue: dialogRefSpy },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            mode: 'edit',
            product: {
              id: 'p-1',
              title: 'Produto antigo',
              description: 'Desc antiga',
              price: '120.00',
              stock_quantity: 5,
              active: true
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NewProductDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const response$ = new Subject<ProductResponse>();
    productApiSpy.updateProduct.and.returnValue(response$);

    component.form.setValue({
      title: 'Produto novo',
      description: 'Desc nova',
      price: 99.9,
      stock_quantity: 4
    });
    component.onSubmit();

    expect(productApiSpy.updateProduct).toHaveBeenCalledWith('p-1', {
      product: {
        title: 'Produto novo',
        description: 'Desc nova',
        price: '99.90',
        stock_quantity: 4
      }
    });
  });
});
