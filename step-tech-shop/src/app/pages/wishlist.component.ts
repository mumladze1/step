import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../core/product.service';
import { WishlistService } from '../core/wishlist.service';
import { IconComponent } from '../ui/icon.component';
import { ProductCardComponent } from '../ui/product-card.component';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink, IconComponent, ProductCardComponent],
  template: `
    <section class="page-head"><div class="container"><h1>Wishlist</h1><p>Products you've saved for later</p></div></section>
    <div class="container cart-wrap">
      @if (items().length === 0) {
        <div class="nores"><app-icon name="heart" [size]="44" [sw]="1.4" /><h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it here.</p><a routerLink="/shop" class="btn-g">Browse Products</a></div>
      } @else { <div class="pgrid">@for (p of items(); track p.id) { <app-product-card [p]="p" /> }</div> }
    </div>`,
})
export class WishlistComponent {
  private svc = inject(ProductService);
  private w = inject(WishlistService);
  items = computed(() => this.svc.products().filter((p) => this.w.ids().includes(p.id)));
}
