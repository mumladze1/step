import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { IconComponent } from '../ui/icon.component';
import { ThumbComponent } from '../ui/thumb.component';
import { OrderSummaryComponent } from '../ui/order-summary.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [DecimalPipe, RouterLink, IconComponent, ThumbComponent, OrderSummaryComponent],
  template: `
    <section class="page-head"><div class="container"><h1>Shopping Cart</h1><p>Review the items in your cart</p></div></section>
    <div class="container cart-wrap">
      @if (cart.items().length === 0) {
        <div class="nores"><app-icon name="cart" [size]="44" [sw]="1.4" /><h3>Your cart is empty</h3><p>Looks like you haven't added anything yet.</p><a routerLink="/shop" class="btn-g">Start Shopping</a></div>
      } @else {
        <div class="cart-grid">
          <div>
            <div class="clines">
              @for (i of cart.items(); track i.product.id) {
                <div class="cline">
                  <a class="cimg" [routerLink]="['/product', i.product.id]"><app-thumb [src]="i.product.image" [category]="i.product.category" [alt]="i.product.name" /></a>
                  <div class="cinfo"><small class="cat">{{ i.product.category }}</small><a [routerLink]="['/product', i.product.id]">{{ i.product.name }}</a><small>USD {{ i.product.price | number: '1.0-2' }}</small></div>
                  <div class="qty">
                    <button type="button" aria-label="Decrease quantity" (click)="cart.setQty(i.product.id, i.qty - 1)"><app-icon name="minus" [size]="15" /></button>
                    <span>{{ i.qty }}</span>
                    <button type="button" aria-label="Increase quantity" (click)="cart.setQty(i.product.id, i.qty + 1)"><app-icon name="plus" [size]="15" /></button>
                  </div>
                  <b class="csum">USD {{ i.qty * i.product.price | number: '1.0-2' }}</b>
                  <button type="button" class="trash" aria-label="Remove" (click)="cart.remove(i.product.id)"><app-icon name="trash" [size]="18" /></button>
                </div>
              }
            </div>
            <div class="cart-actions"><a routerLink="/shop" class="back"><app-icon name="chevron-left" [size]="16" /> Continue shopping</a><button type="button" class="link" (click)="cart.clear()">Clear cart</button></div>
          </div>
          <app-order-summary><a routerLink="/checkout" class="btn-g wide">Proceed to Checkout</a></app-order-summary>
        </div>
      }
    </div>`,
})
export class CartComponent { cart = inject(CartService); }
