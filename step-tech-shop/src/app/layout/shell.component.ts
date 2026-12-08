import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ProductService } from '../core/product.service';
import { CartService, FREE_SHIPPING } from '../core/cart.service';
import { AuthService } from '../core/auth.service';
import { WishlistService } from '../core/wishlist.service';
import { UiService } from '../core/ui.service';
import { categoryIcon } from '../core/models';
import { IconComponent } from '../ui/icon.component';
import { ThumbComponent } from '../ui/thumb.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DecimalPipe, IconComponent, ThumbComponent],
  template: `
    <header class="hdr">
      <div class="container hdr-in">
        <button type="button" class="burger" aria-label="Menu" (click)="menu.set(!menu())"><app-icon [name]="menu() ? 'x' : 'menu'" [size]="22" /></button>
        <a routerLink="/" class="brand"><span class="logo"><app-icon name="briefcase" [size]="20" /></span><span>STEP TECH</span></a>
        <nav class="nav" aria-label="Main">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
          <a routerLink="/shop" routerLinkActive="active">Shop</a>
          <div class="dd">
            <button type="button" class="ddbtn" aria-haspopup="true">Categories <app-icon name="chevron-down" [size]="14" /></button>
            <div class="ddmenu">
              <div class="ddcard">
                @for (c of svc.categories(); track c.name) {
                  <a class="ddi" routerLink="/shop" [queryParams]="{ category: c.name }">
                    <span class="ddic"><app-icon [name]="icon(c.name)" [size]="16" /></span><span class="ddn">{{ c.name }}</span><em>{{ c.count }}</em>
                  </a>
                }
                <a class="ddall" routerLink="/shop">View all products <app-icon name="arrow-right" [size]="14" /></a>
              </div>
            </div>
          </div>
        </nav>

        <div class="hsearch-wrap">
          <form class="hsearch" (submit)="$event.preventDefault(); go()">
            <app-icon name="search" [size]="16" />
            <input type="search" placeholder="Search products..." aria-label="Search products" autocomplete="off"
                   [value]="query()" (input)="query.set($any($event.target).value)" (focus)="focused.set(true)" (blur)="focused.set(false)">
          </form>
          @if (focused() && suggestions().length) {
            <div class="sugg" (mousedown)="$event.preventDefault()">
              @for (s of suggestions(); track s.id) {
                <a class="sg" [routerLink]="['/product', s.id]" (click)="query.set('')">
                  <span class="sgi"><app-thumb [src]="s.image" [category]="s.category" [alt]="s.name" /></span>
                  <span class="sgt"><b>{{ s.name }}</b><small>{{ s.category }}</small></span>
                  <span class="sgp">USD {{ s.price | number: '1.0-0' }}</span>
                </a>
              }
              <a class="sgall" routerLink="/shop" [queryParams]="{ q: query().trim() }" (click)="query.set('')">See all results for “{{ query().trim() }}”</a>
            </div>
          }
        </div>

        <a routerLink="/wishlist" class="iconbtn" aria-label="Wishlist">
          <app-icon name="heart" [size]="20" />@if (wish.count() > 0) { <b>{{ wish.count() }}</b> }
        </a>
        <button type="button" class="iconbtn" aria-label="Open cart" (click)="ui.cartOpen.set(true)">
          <app-icon name="cart" [size]="20" />@if (cart.count() > 0) { <b>{{ cart.count() }}</b> }
        </button>

        @if (auth.user(); as u) {
          <div class="dd acct">
            <button type="button" class="ddbtn user"><span class="avatar">{{ u.name.charAt(0).toUpperCase() }}</span><span class="uname">{{ u.name }}</span><app-icon name="chevron-down" [size]="14" /></button>
            <div class="ddmenu right"><div class="ddcard narrow">
              <a class="ddi" routerLink="/orders"><span class="ddic"><app-icon name="clipboard" [size]="16" /></span><span class="ddn">My Orders</span></a>
              <a class="ddi" routerLink="/wishlist"><span class="ddic"><app-icon name="heart" [size]="16" /></span><span class="ddn">Wishlist</span></a>
              <button type="button" class="ddi btnrow" (click)="auth.logout()"><span class="ddic"><app-icon name="log-out" [size]="16" /></span><span class="ddn">Sign Out</span></button>
            </div></div>
          </div>
        } @else {
          <a routerLink="/login" class="signin">Sign In</a>
        }
      </div>
      @if (menu()) {
        <div class="mnav">
          <a routerLink="/" (click)="menu.set(false)">Home</a>
          <a routerLink="/shop" (click)="menu.set(false)">Shop</a>
          <a routerLink="/wishlist" (click)="menu.set(false)">Wishlist</a>
          <a routerLink="/orders" (click)="menu.set(false)">My Orders</a>
          @for (c of svc.categories(); track c.name) {
            <a class="sub" routerLink="/shop" [queryParams]="{ category: c.name }" (click)="menu.set(false)"><app-icon [name]="icon(c.name)" [size]="16" /> {{ c.name }}</a>
          }
        </div>
      }
    </header>

    <router-outlet />

    <footer class="ftr">
      <div class="container">
        <div class="ftr-grid">
          <div class="ftr-brand">
            <a routerLink="/" class="brand light"><span class="logo"><app-icon name="briefcase" [size]="20" /></span><span>STEP TECH</span></a>
            <p>Premium smartphones, laptops and electronics from the world's top brands. Free shipping on orders over $100.</p>
            <form class="news" (submit)="$event.preventDefault(); subscribe(nl.value); nl.value = ''">
              <input #nl type="email" placeholder="Your email for deals" aria-label="Email for newsletter" required>
              <button type="submit">Subscribe</button>
            </form>
          </div>
          <div><h4>Shop</h4>
            @for (c of svc.categories().slice(0, 6); track c.name) { <a routerLink="/shop" [queryParams]="{ category: c.name }">{{ c.name }}</a> }
          </div>
          <div><h4>Account</h4>
            <a routerLink="/login">Sign In</a><a routerLink="/register">Create Account</a><a routerLink="/orders">My Orders</a><a routerLink="/wishlist">Wishlist</a><a routerLink="/cart">Cart</a>
          </div>
          <div><h4>Why STEP TECH</h4>
            <span>Free shipping over $100</span><span>30-day return policy</span><span>100% secure transactions</span><span>Dedicated 24/7 support</span>
          </div>
        </div>
        <div class="ftr-bar"><small>© {{ year }} STEP TECH. All rights reserved. · Some product photos courtesy of Wikimedia Commons.</small><span class="pay"><i>VISA</i><i>Mastercard</i><i>Cash on delivery</i></span></div>
      </div>
    </footer>

    <div class="scrim" [class.open]="ui.cartOpen()" (click)="ui.cartOpen.set(false)"></div>
    <aside class="drawer" [class.open]="ui.cartOpen()" aria-label="Shopping cart" [attr.aria-hidden]="!ui.cartOpen()">
      <div class="dr-head"><h2>Your Cart <span>({{ cart.count() }})</span></h2><button type="button" class="iconbtn" aria-label="Close cart" (click)="ui.cartOpen.set(false)"><app-icon name="x" [size]="20" /></button></div>
      @if (cart.items().length === 0) {
        <div class="dr-empty"><app-icon name="cart" [size]="44" [sw]="1.4" /><p>Your cart is empty</p><a routerLink="/shop" class="btn-g" (click)="ui.cartOpen.set(false)">Start Shopping</a></div>
      } @else {
        <div class="ship">
          @if (cart.freeLeft() > 0) { <p>Add <b>USD {{ cart.freeLeft() | number: '1.0-2' }}</b> more for free shipping</p> } @else { <p><b>You've unlocked free shipping!</b></p> }
          <div class="bar"><span [style.width.%]="shipPct()"></span></div>
        </div>
        <div class="dr-lines">
          @for (i of cart.items(); track i.product.id) {
            <div class="dl">
              <a class="dl-img" [routerLink]="['/product', i.product.id]" (click)="ui.cartOpen.set(false)"><app-thumb [src]="i.product.image" [category]="i.product.category" [alt]="i.product.name" /></a>
              <div class="dl-info">
                <a [routerLink]="['/product', i.product.id]" (click)="ui.cartOpen.set(false)">{{ i.product.name }}</a>
                <small>USD {{ i.product.price | number: '1.0-2' }}</small>
                <div class="qty sm">
                  <button type="button" aria-label="Decrease" (click)="cart.setQty(i.product.id, i.qty - 1)"><app-icon name="minus" [size]="14" /></button>
                  <span>{{ i.qty }}</span>
                  <button type="button" aria-label="Increase" (click)="cart.setQty(i.product.id, i.qty + 1)"><app-icon name="plus" [size]="14" /></button>
                </div>
              </div>
              <button type="button" class="trash" aria-label="Remove" (click)="cart.remove(i.product.id)"><app-icon name="trash" [size]="17" /></button>
            </div>
          }
        </div>
        <div class="dr-foot">
          @if (cart.discount() > 0) { <div class="sumrow disc"><span>Discount ({{ cart.promo() }})</span><b>−USD {{ cart.discount() | number: '1.0-2' }}</b></div> }
          <div class="sumrow"><span>Subtotal</span><b>USD {{ cart.subtotal() | number: '1.0-2' }}</b></div>
          <a routerLink="/checkout" class="btn-g wide" (click)="ui.cartOpen.set(false)">Checkout</a>
          <a routerLink="/cart" class="btn-line wide" (click)="ui.cartOpen.set(false)">View Cart</a>
        </div>
      }
    </aside>

    <div class="toasts" aria-live="polite">
      @for (t of ui.toasts(); track t.id) { <div class="toast"><app-icon name="check" [size]="16" /> {{ t.msg }}</div> }
    </div>
    @if (showTop()) { <button type="button" class="totop" aria-label="Back to top" (click)="top()"><app-icon name="arrow-up" [size]="20" /></button> }`,
})
export class ShellComponent {
  svc = inject(ProductService);
  cart = inject(CartService);
  auth = inject(AuthService);
  wish = inject(WishlistService);
  ui = inject(UiService);
  private router = inject(Router);
  year = new Date().getFullYear();
  icon = categoryIcon;
  menu = signal(false);
  query = signal('');
  focused = signal(false);
  showTop = signal(false);
  shipPct = computed(() => Math.min(100, (this.cart.net() / FREE_SHIPPING) * 100));
  suggestions = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q.length < 2 ? [] : this.svc.products().filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)).slice(0, 5);
  });

  go(): void {
    const q = this.query().trim();
    void this.router.navigate(['/shop'], { queryParams: q ? { q } : {} });
    this.focused.set(false);
  }
  subscribe(email: string): void { if (email.trim()) this.ui.toast('Thanks for subscribing!'); }
  top(): void { window.scrollTo({ top: 0, behavior: 'smooth' }); }
  @HostListener('window:scroll') onScroll(): void { this.showTop.set(window.scrollY > 600); }
  @HostListener('document:keydown.escape') onEsc(): void { this.ui.cartOpen.set(false); this.menu.set(false); }
}
