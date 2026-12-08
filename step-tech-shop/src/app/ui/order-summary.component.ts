import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CartService, FREE_SHIPPING, PROMO_CODE } from '../core/cart.service';
import { UiService } from '../core/ui.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [DecimalPipe, IconComponent],
  template: `
    <div class="sumcard">
      <h2>Order Summary</h2>
      <div class="ship">
        @if (cart.freeLeft() > 0) { <p>Add <b>USD {{ cart.freeLeft() | number: '1.0-2' }}</b> more for free shipping</p> } @else { <p><b>You've unlocked free shipping!</b></p> }
        <div class="bar"><span [style.width.%]="pct()"></span></div>
      </div>
      @if (cart.promo()) {
        <div class="promo-on"><span><app-icon name="tag" [size]="15" /> {{ cart.promo() }} applied</span><button type="button" class="link" (click)="cart.removePromo()">Remove</button></div>
      } @else {
        <form class="promo-in" (submit)="$event.preventDefault(); apply(code.value)">
          <input #code type="text" placeholder="Promo code (try {{ hint }})" aria-label="Promo code"><button type="submit">Apply</button>
        </form>
        @if (bad()) { <p class="aerr">That code isn't valid.</p> }
      }
      <div class="sumrow"><span>Subtotal</span><b>USD {{ cart.subtotal() | number: '1.0-2' }}</b></div>
      @if (cart.discount() > 0) { <div class="sumrow disc"><span>Discount</span><b>−USD {{ cart.discount() | number: '1.0-2' }}</b></div> }
      <div class="sumrow"><span>Shipping</span><b>{{ cart.shipping() === 0 ? 'Free' : 'USD ' + (cart.shipping() | number: '1.0-2') }}</b></div>
      <div class="sumrow tot"><span>Total</span><b>USD {{ cart.total() | number: '1.0-2' }}</b></div>
      <ng-content />
      @if (cart.promo() === '' ) { <small class="muted">TECH20 gives 20% off keyboards, mice and audio.</small> }
    </div>`,
})
export class OrderSummaryComponent {
  cart = inject(CartService);
  private ui = inject(UiService);
  hint = PROMO_CODE;
  bad = signal(false);
  pct = (): number => Math.min(100, (this.cart.net() / FREE_SHIPPING) * 100);
  apply(v: string): void {
    const ok = this.cart.applyPromo(v);
    this.bad.set(!ok && !!v.trim());
    if (ok) this.ui.toast('Promo code applied');
  }
}
