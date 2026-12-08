import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../core/product.service';
import { CATEGORY_IMAGES } from '../core/bundled-images';
import { IconComponent } from '../ui/icon.component';
import { ThumbComponent } from '../ui/thumb.component';
import { ProductCardComponent } from '../ui/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DecimalPipe, IconComponent, ThumbComponent, ProductCardComponent],
  template: `
    <section class="hero">
      <div class="container hero-in">
        <div class="hero-text">
          <span class="pill-badge"><app-icon name="zap" [size]="16" /> New Arrivals</span>
          <h1>Discover the Future of <span class="gr">Technology</span></h1>
          <p>Shop the latest smartphones, laptops, and cutting-edge electronics from top brands. Free shipping on orders over $100.</p>
          <div class="hero-cta">
            <a routerLink="/shop" class="btn-g">Shop Now <app-icon name="arrow-right" [size]="16" /></a>
            <a routerLink="/shop" [queryParams]="{ sort: 'new' }" class="btn-o">View New Arrivals</a>
          </div>
        </div>
        <div class="hero-vis" aria-hidden="true">
          <div class="hero-stage">
            <span class="hero-glow"></span>
            @if (heroSrc(); as src) {
              <img class="hero-img" [src]="src" alt="" (error)="heroFail()">
            } @else {
              <svg viewBox="0 0 360 500" class="phones">
                <defs>
                  <linearGradient id="hpA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e6e8ec"/><stop offset="1" stop-color="#b6bbc4"/></linearGradient>
                  <linearGradient id="hpB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4b676"/><stop offset="1" stop-color="#b3621c"/></linearGradient>
                  <radialGradient id="hpC" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#303035"/><stop offset="1" stop-color="#0c0c0e"/></radialGradient>
                </defs>
                <path d="M76 294C70 148 290 148 284 294" fill="none" stroke="url(#hpA)" stroke-width="28" stroke-linecap="round"/>
                <path d="M98 286C98 176 262 176 262 286" fill="none" stroke="url(#hpB)" stroke-width="8" stroke-linecap="round"/>
                <g transform="translate(36 238)"><rect width="92" height="156" rx="46" fill="url(#hpA)"/><ellipse cx="46" cy="80" rx="32" ry="54" fill="url(#hpB)"/><ellipse cx="46" cy="80" rx="22" ry="40" fill="url(#hpC)"/></g>
                <g transform="translate(232 238)"><rect width="92" height="156" rx="46" fill="url(#hpA)"/><ellipse cx="46" cy="80" rx="32" ry="54" fill="url(#hpB)"/><ellipse cx="46" cy="80" rx="22" ry="40" fill="url(#hpC)"/></g>
              </svg>
            }
            <span class="chip c1"><app-icon name="smartphone" [size]="22" [sw]="1.8" /> Smartphones</span>
            <span class="chip c2"><app-icon name="monitor" [size]="22" [sw]="1.8" /> Laptops</span>
            <span class="chip c3"><app-icon name="headphones" [size]="22" [sw]="1.8" /> Audio</span>
          </div>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="container">
        <div class="sec-head"><div><h2>Shop by Category</h2><p>Browse our wide selection of tech categories</p></div><a routerLink="/shop" class="vall">View All <app-icon name="chevron-right" [size]="14" /></a></div>
        <div class="cat-grid">
          @for (c of cats(); track c.name) {
            <a class="catcard" routerLink="/shop" [queryParams]="{ category: c.name }">
              <span class="cthumb"><app-thumb [src]="c.image" [category]="c.name" [alt]="c.name" /></span>
              <span class="ctext"><b>{{ c.name }}</b><small>{{ c.count }} products</small></span>
              <app-icon name="arrow-right" [size]="16" />
            </a>
          }
        </div>
      </div>
    </section>

    <section class="sec soft">
      <div class="container">
        <div class="sec-head"><div><h2>Featured Products</h2><p>Handpicked tech essentials just for you</p></div><a routerLink="/shop" class="vall">View All <app-icon name="chevron-right" [size]="14" /></a></div>
        <div class="pgrid">
          @if (svc.loading()) { @for (n of skel; track n) { <div class="skel"></div> } }
          @for (p of svc.featured(); track p.id) { <app-product-card [p]="p" /> }
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="container">
        <div class="promo">
          <div class="promo-l">
            <span class="promo-pill">Limited Time Offer</span>
            <h2>Get 20% Off on All Accessories</h2>
            <p>Use code <code>TECH20</code> at checkout. Valid until end of month.</p>
            <a routerLink="/shop" [queryParams]="{ category: 'Keyboards & Mice' }" class="btn-w">Shop Accessories</a>
          </div>
          <div class="cd" aria-label="Time left">
            @for (c of countdown(); track c.l) { <div><b>{{ c.v | number: '2.0-0' }}</b><span>{{ c.l }}</span></div> }
          </div>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="container">
        <div class="sec-head"><div><span class="just">JUST IN</span><h2>New Arrivals</h2><p>The latest additions to our collection</p></div><a routerLink="/shop" class="vall">View All <app-icon name="chevron-right" [size]="14" /></a></div>
        <div class="pgrid">
          @if (svc.loading()) { @for (n of skel; track n) { <div class="skel"></div> } }
          @for (p of svc.newArrivals(); track p.id) { <app-product-card [p]="p" [showNew]="true" /> }
        </div>
      </div>
    </section>

    <section class="sec soft">
      <div class="container">
        <div class="sec-head"><div><h2>Top Rated</h2><p>Customer favourites with the best ratings</p></div>
          <div class="arrows"><button type="button" aria-label="Scroll left" (click)="sc.scrollBy({ left: -sc.clientWidth * .8, behavior: 'smooth' })"><app-icon name="chevron-left" [size]="18" /></button>
            <button type="button" aria-label="Scroll right" (click)="sc.scrollBy({ left: sc.clientWidth * .8, behavior: 'smooth' })"><app-icon name="chevron-right" [size]="18" /></button></div>
        </div>
        <div class="hscroll" #sc>@for (p of svc.topRated(); track p.id) { <div class="hs-item"><app-product-card [p]="p" /></div> }</div>
      </div>
    </section>

    <section class="sec">
      <div class="container">
        <div class="sec-head"><div><h2>Top Brands</h2><p>Shop the names you trust</p></div><a routerLink="/shop" class="vall">All Products <app-icon name="chevron-right" [size]="14" /></a></div>
        <div class="brands">
          @for (b of svc.brands().slice(0, 10); track b.name) {
            <a class="brand-chip" routerLink="/shop" [queryParams]="{ brand: b.name }"><b>{{ b.name }}</b><small>{{ b.count }} {{ b.count === 1 ? 'product' : 'products' }}</small></a>
          }
        </div>
      </div>
    </section>

    <section class="sec soft">
      <div class="container feat-grid">
        @for (f of features; track f.t) {
          <div class="feat"><span class="fic"><app-icon [name]="f.i" [size]="22" /></span><b>{{ f.t }}</b><small>{{ f.d }}</small></div>
        }
      </div>
    </section>`,
})
export class HomeComponent implements OnInit, OnDestroy {
  svc = inject(ProductService);
  /** Hero photo in src/assets (replace the file to change it); if it can't load, drawn headphones are shown. */
  private heroSrcs = ['assets/headphones.png'];
  private heroIdx = signal(0);
  heroSrc = computed(() => this.heroSrcs[this.heroIdx()]);
  heroFail(): void { this.heroIdx.update((i) => i + 1); }
  skel = [1, 2, 3, 4];
  cats = computed(() => this.svc.categories().slice(0, 4).map((c) => ({
    ...c, image: CATEGORY_IMAGES[c.name.toLowerCase()] ?? this.svc.products().find((p) => p.category === c.name && p.image)?.image,
  })));
  features = [
    { i: 'truck', t: 'Free Shipping', d: 'On orders over $100' },
    { i: 'shield', t: 'Secure Payment', d: '100% secure transactions' },
    { i: 'refresh', t: 'Easy Returns', d: '30-day return policy' },
    { i: 'message', t: '24/7 Support', d: 'Dedicated customer care' },
  ];
  now = signal(Date.now());
  private timer?: number;
  countdown = computed(() => {
    const d = new Date(this.now());
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
    const s = Math.max(0, Math.floor((end - this.now()) / 1000));
    return [{ v: Math.floor(s / 86400), l: 'Days' }, { v: Math.floor((s % 86400) / 3600), l: 'Hours' }, { v: Math.floor((s % 3600) / 60), l: 'Min' }, { v: s % 60, l: 'Sec' }];
  });
  ngOnInit(): void { this.timer = window.setInterval(() => this.now.set(Date.now()), 1000); }
  ngOnDestroy(): void { clearInterval(this.timer); }
}
