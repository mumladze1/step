import { Component, Input, computed, inject } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { IconComponent } from '../ui/icon.component';
import { ThumbComponent } from '../ui/thumb.component';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [DecimalPipe, DatePipe, RouterLink, IconComponent, ThumbComponent],
  template: `
    <section class="page-head"><div class="container"><h1>My Orders</h1><p>Orders placed from this browser</p></div></section>
    <div class="container cart-wrap">
      @if (cart.orders().length === 0) {
        <div class="nores"><app-icon name="clipboard" [size]="44" [sw]="1.4" /><h3>No orders yet</h3><p>When you place an order, it will show up here.</p><a routerLink="/shop" class="btn-g">Start Shopping</a></div>
      }
      @for (o of cart.orders(); track o.id) {
        <article class="order">
          <header><div><b>Order {{ o.id }}</b><small>{{ o.date | date: 'medium' }} · {{ o.payment }}</small></div><span class="status">Processing</span></header>
          <div class="ol">@for (i of o.items; track i.product.id) {
            <div><span class="mi"><app-thumb [src]="i.product.image" [category]="i.product.category" [alt]="i.product.name" /></span><span class="mt">{{ i.product.name }} <small>× {{ i.qty }}</small></span><b>USD {{ i.qty * i.product.price | number: '1.0-2' }}</b></div>
          }</div>
          <footer><span>Ship to {{ o.customer.name }}, {{ o.customer.city }}</span><b>Total USD {{ o.total | number: '1.0-2' }}</b></footer>
        </article>
      }
    </div>`,
})
export class OrdersComponent { cart = inject(CartService); }

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [DecimalPipe, RouterLink, IconComponent],
  template: `
    <div class="container cart-wrap">
      <div class="nores success">
        <span class="okic"><app-icon name="check" [size]="34" [sw]="2.5" /></span>
        <h3>Thank you for your order!</h3>
        @if (order(); as o) {
          <p>Order <b>{{ o.id }}</b> is confirmed. A confirmation will be sent to {{ o.customer.email }}.</p>
          <p class="muted">{{ o.items.length }} {{ o.items.length === 1 ? 'item' : 'items' }} · Total USD {{ o.total | number: '1.0-2' }} · Pay by {{ o.payment }}</p>
        }
        <div class="hero-cta center"><a routerLink="/orders" class="btn-line">View My Orders</a><a routerLink="/shop" class="btn-g">Continue Shopping</a></div>
      </div>
    </div>`,
})
export class OrderSuccessComponent {
  cart = inject(CartService);
  private oid = '';
  @Input() set id(v: string) { this.oid = v; }
  order = computed(() => this.cart.orders().find((o) => o.id === this.oid));
}
