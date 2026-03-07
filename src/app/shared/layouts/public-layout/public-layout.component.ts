import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NavbarComponent, NavCategoryLink } from '../../components/navbar/navbar.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { CartDrawerComponent } from '../../components/cart-drawer/cart-drawer.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [NavbarComponent, FooterComponent, CartDrawerComponent],
  templateUrl: './public-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PublicLayoutComponent {
  readonly categories = input<NavCategoryLink[]>([]);
}
