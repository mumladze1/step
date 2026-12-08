import { Component, Input, computed, inject, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../core/product.service';
import { CartService } from '../core/cart.service';
import { WishlistService } from '../core/wishlist.service';
import { UiService } from '../core/ui.service';
import { AuthService } from '../core/auth.service';
import { Product, Review } from '../core/models';
import { load, save } from '../core/storage';
import { IconComponent } from '../ui/icon.component';
import { ThumbComponent } from '../ui/thumb.component';
import { StarsComponent } from '../ui/stars.component';
import { ProductCardComponent } from '../ui/product-card.component';

const RV = 'step-tech-reviews', RECENT = 'step-tech-recent';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [DecimalPipe, DatePipe, RouterLink, IconComponent, ThumbComponent, StarsComponent, ProductCardComponent],
  template: `
    <div class="container detail-wrap">
      @if (!svc.loading()) {
        @if (prod(); as p) {
          <nav class="crumbs" aria-label="Breadcrumb"><a routerLink="/">Home</a><span>/</span><a routerLink="/shop">Shop</a><span>/</span>
            <a routerLink="/shop" [queryParams]="{ category: p.category }">{{ p.category }}</a><span>/</span><b>{{ p.name }}</b></nav>
          <section class="detail">
            <div class="dimg" (mousemove)="zoom($event)" [style.--zx]="zx()" [style.--zy]="zy()"><app-thumb [src]="p.image" [category]="p.category" [alt]="p.name" />
              @if (p.isNew) { <span class="badge new">NEW</span> }
            </div>
            <div class="dinfo">
              <div class="meta"><span class="cat">{{ p.category }}</span>@if (p.brand) { <span class="dot">•</span><span class="brand">{{ p.brand }}</span> }</div>
              <h1>{{ p.name }}</h1>
              <div class="rate big"><app-stars [rating]="p.rating" [size]="17" /><span>{{ p.rating | number: '1.1-1' }}</span><button type="button" class="link rv-link" (click)="showReviews()">{{ reviews().length }} {{ reviews().length === 1 ? 'review' : 'reviews' }}</button></div>
              <div class="dprice">USD {{ p.price | number: '1.0-2' }}</div>
              <p class="stock" [class.out]="!p.inStock"><app-icon [name]="p.inStock ? 'check' : 'x'" [size]="15" /> {{ p.inStock ? 'In stock — ready to ship' : 'Currently out of stock' }}</p>
              <p class="lead">{{ lead(p.brand, p.name, p.category) }}</p>
              <div class="buyrow">
                <div class="qty">
                  <button type="button" aria-label="Decrease quantity" (click)="qty.set(max(1, qty() - 1))"><app-icon name="minus" [size]="16" /></button>
                  <span>{{ qty() }}</span>
                  <button type="button" aria-label="Increase quantity" (click)="qty.set(min(10, qty() + 1))"><app-icon name="plus" [size]="16" /></button>
                </div>
                <button type="button" class="btn-g grow" [disabled]="!p.inStock" (click)="add(false)"><app-icon name="cart" [size]="18" /> Add to Cart</button>
                <button type="button" class="wishbtn" [class.on]="wish.has(p.id)" aria-label="Toggle wishlist" (click)="toggleWish()"><app-icon name="heart" [size]="20" [fill]="wish.has(p.id) ? 'currentColor' : 'none'" /></button>
              </div>
              <button type="button" class="btn-dark wide" [disabled]="!p.inStock" (click)="add(true)">Buy Now</button>
              <ul class="perks">
                <li><app-icon name="truck" [size]="18" /><span><b>Free shipping</b> on orders over $100</span></li>
                <li><app-icon name="refresh" [size]="18" /><span><b>30-day returns</b> — easy return policy</span></li>
                <li><app-icon name="shield" [size]="18" /><span><b>Secure payment</b> — 100% secure transactions</span></li>
              </ul>
            </div>
          </section>

          <section class="tabs" id="reviews">
            <div class="tabbar" role="tablist">
              @for (t of tabs; track t.id) { <button type="button" role="tab" [class.on]="tab() === t.id" [attr.aria-selected]="tab() === t.id" (click)="tab.set(t.id)">{{ t.label }}@if (t.id === 'reviews') { ({{ reviews().length }}) }</button> }
            </div>
            <div class="tabbody">
              @if (tab() === 'description') {
                <p>{{ lead(p.brand, p.name, p.category) }}</p>
                <p>Every order from STEP TECH ships quickly, is packed with care and is backed by our 30-day return policy, so you can buy with confidence.</p>
              } @else if (tab() === 'specs') {
                <table class="spec">
                  <tr><th>Brand</th><td>{{ p.brand || '—' }}</td></tr><tr><th>Category</th><td>{{ p.category || '—' }}</td></tr>
                  <tr><th>Rating</th><td>{{ p.rating | number: '1.1-1' }} / 5</td></tr><tr><th>Availability</th><td>{{ p.inStock ? 'In stock' : 'Out of stock' }}</td></tr>
                  <tr><th>Price</th><td>USD {{ p.price | number: '1.0-2' }}</td></tr><tr><th>Product ID</th><td>{{ p.id }}</td></tr>
                </table>
              } @else {
                <div class="rvgrid">
                  <div>
                    @if (reviews().length === 0) { <p class="muted">No reviews yet — be the first to share your thoughts.</p> }
                    @for (r of reviews(); track r.date) {
                      <article class="rv-card"><div class="rv-h"><b>{{ r.name }}</b><app-stars [rating]="r.rating" [size]="13" /><small>{{ r.date | date: 'mediumDate' }}</small></div><p>{{ r.text }}</p></article>
                    }
                  </div>
                  <form class="rvform" (submit)="$event.preventDefault(); submitReview()">
                    <h3>Write a review</h3>
                    <div class="starpick" role="radiogroup" aria-label="Your rating">
                      @for (n of [1, 2, 3, 4, 5]; track n) { <button type="button" [class.on]="n <= rrate()" [attr.aria-label]="n + ' stars'" (click)="rrate.set(n)"><app-icon name="star" [size]="24" [fill]="n <= rrate() ? 'currentColor' : 'none'" /></button> }
                    </div>
                    <input class="fld" type="text" placeholder="Your name" aria-label="Your name" [value]="rname()" (input)="rname.set($any($event.target).value)">
                    <textarea class="fld" rows="4" placeholder="Share your experience…" aria-label="Review" [value]="rtext()" (input)="rtext.set($any($event.target).value)"></textarea>
                    <button type="submit" class="btn-g">Submit Review</button>
                  </form>
                </div>
              }
            </div>
          </section>

          @if (related().length) {
            <section class="rel"><h2>Related Products</h2><div class="pgrid">@for (r of related(); track r.id) { <app-product-card [p]="r" /> }</div></section>
          }
          @if (recent().length) {
            <section class="rel"><h2>Recently Viewed</h2><div class="pgrid">@for (r of recent(); track r.id) { <app-product-card [p]="r" /> }</div></section>
          }
        } @else {
          <div class="nores"><app-icon name="search" [size]="40" [sw]="1.4" /><h3>Product not found</h3><p>It may have been removed or the link is incorrect.</p><a routerLink="/shop" class="btn-g">Back to Shop</a></div>
        }
      } @else { <div class="skel tall"></div> }
    </div>`,
})
export class ProductDetailComponent {
  svc = inject(ProductService);
  cart = inject(CartService);
  wish = inject(WishlistService);
  private ui = inject(UiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  private pid = signal('');
  @Input() set id(v: string) { this.pid.set(v); this.qty.set(1); this.tab.set('description'); this.remember(v); }

  tabs = [{ id: 'description', label: 'Description' }, { id: 'specs', label: 'Specifications' }, { id: 'reviews', label: 'Reviews' }];
  tab = signal('description');
  qty = signal(1);
  zx = signal('50%'); zy = signal('50%');
  rrate = signal(5); rname = signal(this.auth.user()?.name ?? ''); rtext = signal('');
  private store = signal<Record<string, Review[]>>(load(RV, {}));
  private recentIds = signal<string[]>(load<string[]>(RECENT, []));

  prod = computed(() => this.svc.products().find((x) => x.id === this.pid()));
  reviews = computed(() => this.store()[this.pid()] ?? []);
  related = computed(() => { const p = this.prod(); return p ? this.svc.products().filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4) : []; });
  recent = computed(() => this.recentIds().filter((i) => i !== this.pid()).map((i) => this.svc.products().find((x) => x.id === i)).filter((x): x is Product => !!x).slice(0, 4));

  min = Math.min; max = Math.max;
  showReviews(): void {
    this.tab.set('reviews');
    setTimeout(() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  lead(brand: string, name: string, cat: string): string {
    return `${name}${brand ? ' by ' + brand : ''} is a standout choice in ${cat.toLowerCase() || 'tech'}: thoughtfully built, reliable, and ready to elevate your everyday setup.`;
  }
  zoom(e: MouseEvent): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.zx.set(((e.clientX - r.left) / r.width) * 100 + '%'); this.zy.set(((e.clientY - r.top) / r.height) * 100 + '%');
  }
  add(buyNow: boolean): void {
    const p = this.prod(); if (!p) return;
    this.cart.add(p, this.qty());
    if (buyNow) void this.router.navigateByUrl('/checkout'); else { this.ui.toast(`${p.name} added to cart`); this.ui.cartOpen.set(true); }
  }
  toggleWish(): void { const p = this.prod(); if (p) this.ui.toast(this.wish.toggle(p.id) ? 'Saved to your wishlist' : 'Removed from wishlist'); }
  submitReview(): void {
    const text = this.rtext().trim(), name = this.rname().trim();
    if (!name || text.length < 5) { this.ui.toast('Please add your name and a short review'); return; }
    const all = { ...this.store() }, id = this.pid();
    all[id] = [{ name, rating: this.rrate(), text, date: new Date().toISOString() }, ...(all[id] ?? [])];
    this.store.set(all); save(RV, all); this.rtext.set(''); this.ui.toast('Thanks for your review!');
  }
  private remember(id: string): void {
    const l = [id, ...this.recentIds().filter((x) => x !== id)].slice(0, 9);
    this.recentIds.set(l); save(RECENT, l);
  }
}
