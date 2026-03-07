import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DsProductCardComponent } from './ds-product-card.component';

describe('DsProductCardComponent', () => {
  let fixture: ComponentFixture<DsProductCardComponent>;
  let component: DsProductCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DsProductCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DsProductCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('product', {
      id: 'p-1',
      title: 'Produto',
      category: 'Marketplace',
      price: 'R$ 10,00',
      priceValue: 10,
      rating: 4.5,
      reviews: 10
    });
    fixture.detectChanges();
  });

  it('should emit productSelect when card is clicked', () => {
    const emitSpy = spyOn(component.productSelect, 'emit');
    const card = fixture.nativeElement.querySelector('article') as HTMLElement;

    card.click();

    expect(emitSpy).toHaveBeenCalled();
  });

  it('should emit addToCart when add button is clicked', () => {
    const emitSpy = spyOn(component.addToCart, 'emit');
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    button.click();

    expect(emitSpy).toHaveBeenCalled();
  });
});
