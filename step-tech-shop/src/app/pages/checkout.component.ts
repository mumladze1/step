import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { AuthService } from '../core/auth.service';
import { UiService } from '../core/ui.service';
import { IconComponent } from '../ui/icon.component';
import { ThumbComponent } from '../ui/thumb.component';
import { OrderSummaryComponent } from '../ui/order-summary.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [DecimalPipe, RouterLink, IconComponent, ThumbComponent, OrderSummaryComponent],
  template: `
    <section class="page-head"><div class="container"><h1>Checkout</h1><p>Complete your order in a few steps</p></div></section>
    <div class="container cart-wrap">
      @if (cart.items().length === 0) {
        <div class="nores"><app-icon name="cart" [size]="44" [sw]="1.4" /><h3>Your cart is empty</h3><p>Add something to your cart before checking out.</p><a routerLink="/shop" class="btn-g">Browse Products</a></div>
      } @else {
        <div class="cart-grid">
          <form class="cform" (submit)="$event.preventDefault(); submit()" novalidate>
            <h2>Contact &amp; delivery</h2>
            <div class="frow">
              <label>Full name<input class="fld" type="text" autocomplete="name" [value]="f.name()" (input)="f.name.set($any($event.target).value)"></label>
              <label>Email<input class="fld" type="email" autocomplete="email" [value]="f.email()" (input)="f.email.set($any($event.target).value)"></label>
            </div>
            <div class="frow">
              <label>Phone<input class="fld" type="tel" autocomplete="tel" [value]="f.phone()" (input)="f.phone.set($any($event.target).value)"></label>
              <label>City<input class="fld" type="text" autocomplete="address-level2" [value]="f.city()" (input)="f.city.set($any($event.target).value)"></label>
            </div>
            <label>Address<input class="fld" type="text" autocomplete="street-address" [value]="f.address()" (input)="f.address.set($any($event.target).value)"></label>

            <h2>Payment</h2>
            <div class="paychoice">
              <button type="button" [class.sel]="pay() === 'Card'" (click)="pay.set('Card')"><app-icon name="credit-card" [size]="18" /> Card</button>
              <button type="button" [class.sel]="pay() === 'Cash on delivery'" (click)="pay.set('Cash on delivery')"><app-icon name="package" [size]="18" /> Cash on delivery</button>
            </div>
            @if (pay() === 'Card') {
              <label>Card number<input class="fld" type="text" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" [value]="card()" (input)="card.set($any($event.target).value)"></label>
              <div class="frow">
                <label>Expiry<input class="fld" type="text" autocomplete="cc-exp" placeholder="MM/YY" [value]="exp()" (input)="exp.set($any($event.target).value)"></label>
                <label>CVC<input class="fld" type="text" inputmode="numeric" autocomplete="cc-csc" placeholder="123" [value]="cvc()" (input)="cvc.set($any($event.target).value)"></label>
              </div>
              <small class="muted">Demo checkout — card details are never stored or sent anywhere.</small>
            }
            @if (error()) { <p class="aerr" role="alert">{{ error() }}</p> }
          </form>
          <div>
            <app-order-summary><button type="button" class="btn-g wide" (click)="submit()">Place Order · USD {{ cart.total() | number: '1.0-2' }}</button></app-order-summary>
            <div class="mini">
              @for (i of cart.items(); track i.product.id) {
                <div><span class="mi"><app-thumb [src]="i.product.image" [category]="i.product.category" [alt]="i.product.name" /></span><span class="mt">{{ i.product.name }} <small>× {{ i.qty }}</small></span></div>
              }
            </div>
          </div>
        </div>
      }
    </div>`,
})
export class CheckoutComponent {
  cart = inject(CartService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private ui = inject(UiService);
  f = { name: signal(this.auth.user()?.name ?? ''), email: signal(this.auth.user()?.email ?? ''), phone: signal(''), city: signal(''), address: signal('') };
  pay = signal('Card');
  card = signal(''); exp = signal(''); cvc = signal('');
  error = signal('');

  submit(): void {
    const { name, email, phone, city, address } = this.f;
    if (!name().trim() || !city().trim() || !address().trim() || phone().replace(/\D/g, '').length < 6) return this.error.set('Please fill in your name, phone, city and address.');
    if (!/^\S+@\S+\.\S+$/.test(email())) return this.error.set('Please enter a valid email address.');
    if (this.pay() === 'Card' && (this.card().replace(/\D/g, '').length < 12 || !/^\d{2}\s*\/\s*\d{2}$/.test(this.exp()) || this.cvc().replace(/\D/g, '').length < 3))
      return this.error.set('Please check your card details.');
    this.error.set('');
    const order = this.cart.placeOrder({ name: name().trim(), email: email().trim(), phone: phone().trim(), city: city().trim(), address: address().trim() }, this.pay());
    this.ui.toast('Order placed!');
    void this.router.navigate(['/order-success', order.id]);
  }
}
