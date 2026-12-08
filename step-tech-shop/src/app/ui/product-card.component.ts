import { Component, Input, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../core/models';
import { CartService } from '../core/cart.service';
import { WishlistService } from '../core/wishlist.service';
import { UiService } from '../core/ui.service';
import { IconComponent } from './icon.component';
import { ThumbComponent } from './thumb.component';
import { StarsComponent } from './stars.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, DecimalPipe, IconComponent, ThumbComponent, StarsComponent],
  template: `
    <article class="pcard">
      <div class="pimg">
        <a class="pimga" [routerLink]="['/product', p.id]" [attr.aria-label]="p.name"><app-thumb [src]="p.image" [category]="p.category" [alt]="p.name" /></a>
        @if (showNew) { <span class="badge new">NEW</span> }
        @if (!p.inStock) { <span class="badge sold">SOLD OUT</span> }
        <button type="button" class="heart" [class.on]="wish.has(p.id)" [attr.aria-pressed]="wish.has(p.id)" aria-label="Toggle wishlist" (click)="toggleWish()">
          <app-icon name="heart" [size]="17" [fill]="wish.has(p.id) ? 'currentColor' : 'none'" />
        </button>
      </div>
      <div class="pbody">
        <div class="meta"><span class="cat">{{ p.category }}</span>@if (p.brand) { <span class="dot">•</span><span class="brand">{{ p.brand }}</span> }</div>
        <a class="pname" [routerLink]="['/product', p.id]">{{ p.name }}</a>
        <div class="rate"><app-stars [rating]="p.rating" /><span>{{ p.rating | number: '1.1-1' }}</span></div>
        <div class="pprice">USD {{ p.price | number: '1.0-2' }}</div>
        <button type="button" class="addbtn" [disabled]="!p.inStock" (click)="add()">
          @if (p.inStock) { <app-icon name="cart" [size]="16" /> Add to Cart } @else { Out of Stock }
        </button>
      </div>
    </article>`,
})
export class ProductCardComponent {
  @Input({ required: true }) p!: Product;
  @Input() showNew = false;
  cart = inject(CartService);
  wish = inject(WishlistService);
  private ui = inject(UiService);

  add(): void { this.cart.add(this.p); this.ui.toast(`${this.p.name} added to cart`); }
  toggleWish(): void { this.ui.toast(this.wish.toggle(this.p.id) ? 'Saved to your wishlist' : 'Removed from wishlist'); }
}
