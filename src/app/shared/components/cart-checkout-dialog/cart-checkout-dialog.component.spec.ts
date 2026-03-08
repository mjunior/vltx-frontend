import { fakeAsync, ComponentFixture, TestBed, tick } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { CartFacadeService } from '../../../core/cart/cart-facade.service';
import { CartCheckoutDialogComponent, CartCheckoutDialogData } from './cart-checkout-dialog.component';

describe('CartCheckoutDialogComponent', () => {
  let fixture: ComponentFixture<CartCheckoutDialogComponent>;
  let cartFacadeSpy: jasmine.SpyObj<CartFacadeService>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<CartCheckoutDialogComponent>>;
  let routerSpy: jasmine.SpyObj<Router>;

  const dialogData: CartCheckoutDialogData = {
    totalQuantity: 2,
    subtotal: 180,
    items: [
      {
        productId: 'p-1',
        cartItemId: 'ci-1',
        title: 'Produto A',
        unitPrice: 90,
        quantity: 2,
        emoji: '📦'
      }
    ]
  };

  beforeEach(async () => {
    cartFacadeSpy = jasmine.createSpyObj<CartFacadeService>('CartFacadeService', ['checkoutWithWallet']);
    cartFacadeSpy.checkoutWithWallet.and.returnValue(of({ success: true }));

    dialogRefSpy = jasmine.createSpyObj<MatDialogRef<CartCheckoutDialogComponent>>('MatDialogRef', ['close']);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);
    routerSpy.navigate.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      imports: [CartCheckoutDialogComponent],
      providers: [
        { provide: CartFacadeService, useValue: cartFacadeSpy },
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: dialogData },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CartCheckoutDialogComponent);
    fixture.detectChanges();
  });

  it('should render summary and disabled payment methods with coming-soon pill', () => {
    const native = fixture.nativeElement as HTMLElement;

    expect(native.textContent).toContain('Produto A');
    expect(native.textContent).toContain('R$ 180,00');
    expect(native.textContent).toContain('Em breve');

    const pixButton = native.querySelector('button[aria-label="Selecionar PIX"]') as HTMLButtonElement;
    const cardButton = native.querySelector('button[aria-label="Selecionar Credit Card"]') as HTMLButtonElement;

    expect(pixButton.disabled).toBeTrue();
    expect(cardButton.disabled).toBeTrue();
  });

  it('should call wallet checkout and redirect to orders when successful', fakeAsync(() => {
    const confirmButton = fixture.nativeElement.querySelector(
      'button[aria-label="Confirmar pagamento com wallet"]'
    ) as HTMLButtonElement;

    confirmButton.click();
    tick(1400);

    expect(cartFacadeSpy.checkoutWithWallet).toHaveBeenCalled();
    expect(dialogRefSpy.close).toHaveBeenCalledWith(true);
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard/orders']);
  }));

  it('should keep dialog open and show message on checkout error', () => {
    cartFacadeSpy.checkoutWithWallet.and.returnValue(of({ success: false, message: 'Erro no checkout.' }));

    const localFixture = TestBed.createComponent(CartCheckoutDialogComponent);
    localFixture.detectChanges();

    const confirmButton = localFixture.nativeElement.querySelector(
      'button[aria-label="Confirmar pagamento com wallet"]'
    ) as HTMLButtonElement;

    confirmButton.click();
    localFixture.detectChanges();

    expect(dialogRefSpy.close).not.toHaveBeenCalled();
    expect(localFixture.nativeElement.textContent).toContain('Erro no checkout.');
  });

  it('should play refused sound when checkout returns 422', () => {
    const playSpy = jasmine.createSpy('play').and.returnValue(Promise.resolve());
    const audioCtorSpy = spyOn(window as Window & typeof globalThis, 'Audio').and.returnValue({
      currentTime: 0,
      play: playSpy
    } as unknown as HTMLAudioElement);

    cartFacadeSpy.checkoutWithWallet.and.returnValue(
      of({
        success: false,
        errorStatus: 422,
        message: 'Pagamento recusado.'
      })
    );

    const localFixture = TestBed.createComponent(CartCheckoutDialogComponent);
    localFixture.detectChanges();

    const confirmButton = localFixture.nativeElement.querySelector(
      'button[aria-label="Confirmar pagamento com wallet"]'
    ) as HTMLButtonElement;

    confirmButton.click();

    expect(audioCtorSpy).toHaveBeenCalledWith('/sounds/tf_nemesis.mp3');
    expect(playSpy).toHaveBeenCalled();
  });

  it('should show backend validation loading state while request is pending', fakeAsync(() => {
    const pending$ = new Subject<{ success: boolean; message?: string }>();
    cartFacadeSpy.checkoutWithWallet.and.returnValue(pending$);

    const localFixture = TestBed.createComponent(CartCheckoutDialogComponent);
    localFixture.detectChanges();

    const confirmButton = localFixture.nativeElement.querySelector(
      'button[aria-label="Confirmar pagamento com wallet"]'
    ) as HTMLButtonElement;

    confirmButton.click();
    localFixture.detectChanges();

    expect(localFixture.nativeElement.textContent).toContain('Validando backend');
    expect(localFixture.nativeElement.textContent).toContain('Criptografando transação wallet');

    tick(600);
    localFixture.detectChanges();
    expect(localFixture.nativeElement.textContent).toContain('Validando assinatura no backend');

    pending$.next({ success: true });
    pending$.complete();
    tick(1400);
    localFixture.detectChanges();

    expect(dialogRefSpy.close).toHaveBeenCalledWith(true);
  }));
});
