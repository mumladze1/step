import { Component, Input, WritableSignal, computed, inject, signal } from '@angular/core';
import { ProductService } from '../core/product.service';
import { IconComponent } from '../ui/icon.component';
import { StarsComponent } from '../ui/stars.component';
import { ProductCardComponent } from '../ui/product-card.component';

interface Chip { label: string; clear: () => void; }

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [IconComponent, StarsComponent, ProductCardComponent],
  template: `
    <section class="page-head"><div class="container"><h1>All Products</h1><p>Discover our full range of tech products</p></div></section>
    <div class="container shop">
      <aside class="filters" [class.open]="fopen()">
        <h2>Filters</h2><hr>
        <h3>Categories</h3>
        <ul class="radios">
          @for (c of svc.categories(); track c.name) {
            <li><button type="button" class="radio" [class.sel]="cat() === c.name" (click)="set(cat, cat() === c.name ? null : c.name)">
              <span class="rb"></span><span class="rl">{{ c.name }}</span><em>{{ c.count }}</em></button></li>
          }
        </ul>
        <h3 class="withic"><app-icon name="star" [size]="14" fill="currentColor" /> Min Rating</h3>
        <div class="rates">
          @for (r of [4, 3, 2, 1]; track r) {
            <button type="button" class="rbtn" [class.sel]="minRating() === r" (click)="set(minRating, minRating() === r ? 0 : r)">
              <app-stars [rating]="r" [size]="13" /> {{ r }} &amp; up</button>
          }
        </div>
        <h3>Price Range</h3>
        <div class="prange">
          <label><small>Min</small><input type="number" min="0" placeholder="$0" [value]="minPrice() ?? ''" (input)="set(minPrice, num($any($event.target).value))"></label>
          <span class="sep">-</span>
          <label><small>Max</small><input type="number" min="0" placeholder="$9999" [value]="maxPrice() ?? ''" (input)="set(maxPrice, num($any($event.target).value))"></label>
        </div>
        <h3>Brand</h3>
        <input class="fld" type="text" placeholder="Search brands..." [value]="brand()" (input)="set(brand, $any($event.target).value)">
        @if (brandHints().length) {
          <div class="bhints">@for (b of brandHints(); track b) { <button type="button" (click)="set(brand, b)">{{ b }}</button> }</div>
        }
        <h3>Availability</h3>
        <label class="chk"><input type="checkbox" [checked]="inStock()" (change)="set(inStock, $any($event.target).checked)"><span class="cb"></span> In Stock Only</label>
        <button type="button" class="clear" (click)="clearAll()"><app-icon name="reset" [size]="16" /> Clear All Filters</button>
      </aside>

      <section class="results">
        <div class="topbar">
          <label class="sbox"><app-icon name="search" [size]="18" />
            <input type="search" placeholder="Search products..." aria-label="Search products" [value]="search()" (input)="set(search, $any($event.target).value)"></label>
          <span class="count">{{ total() }} products</span>
          <select class="sel-ctl" aria-label="Sort by" [value]="sort()" (change)="set(sort, $any($event.target).value)">
            <option value="" disabled>Sort by</option>
            <option value="new">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="name">Name: A to Z</option>
          </select>
          <div class="vtoggle" role="group" aria-label="View">
            <button type="button" [class.on]="view() === 'grid'" aria-label="Grid view" (click)="view.set('grid')"><app-icon name="grid" [size]="17" /></button>
            <button type="button" [class.on]="view() === 'list'" aria-label="List view" (click)="view.set('list')"><app-icon name="list" [size]="17" /></button>
          </div>
          <button type="button" class="fbtn" (click)="fopen.set(!fopen())"><app-icon name="filter" [size]="16" /> Filters</button>
        </div>

        @if (chips().length) {
          <div class="chips">
            @for (c of chips(); track c.label) { <button type="button" class="fchip" (click)="c.clear()">{{ c.label }} <app-icon name="x" [size]="13" /></button> }
            <button type="button" class="link" (click)="clearAll()">Clear all</button>
          </div>
        }

        @if (svc.loading()) { <div class="sgrid">@for (n of [1, 2, 3, 4]; track n) { <div class="skel"></div> }</div> }
        @else if (total() === 0) {
          <div class="nores"><app-icon name="search" [size]="40" [sw]="1.4" /><h3>No products found</h3><p>Try adjusting your filters or search term.</p><button type="button" class="btn-g" (click)="clearAll()">Clear All Filters</button></div>
        }
        <div class="sgrid" [class.list]="view() === 'list'">@for (p of shown(); track p.id) { <app-product-card [p]="p" /> }</div>

        @if (total() > 0) {
          <div class="pager">
            <button type="button" class="pg" [disabled]="current() === 1" (click)="goto(current() - 1)" aria-label="Previous page"><app-icon name="chevron-left" [size]="16" /></button>
            @for (n of pageNumbers(); track n) { <button type="button" class="pg" [class.on]="n === current()" (click)="goto(n)">{{ n }}</button> }
            <button type="button" class="pg" [disabled]="current() === pages()" (click)="goto(current() + 1)" aria-label="Next page"><app-icon name="chevron-right" [size]="16" /></button>
            <select class="sel-ctl size" aria-label="Items per page" [value]="pageSize()" (change)="set(pageSize, +$any($event.target).value)">
              @for (s of [8, 16, 24]; track s) { <option [value]="s">{{ s }} / page</option> }
            </select>
          </div>
        }
      </section>
    </div>`,
})
export class ShopComponent {
  svc = inject(ProductService);

  @Input() set category(v: string | undefined) { this.cat.set(v ?? null); this.page.set(1); }
  @Input() set q(v: string | undefined) { this.search.set(v ?? ''); this.page.set(1); }

  cat = signal<string | null>(null);
  search = signal('');
  minRating = signal(0);
  minPrice = signal<number | null>(null);
  maxPrice = signal<number | null>(null);
  brand = signal('');
  inStock = signal(false);
  sort = signal('');
  page = signal(1);
  pageSize = signal(8);
  view = signal<'grid' | 'list'>('grid');
  fopen = signal(false);

  @Input('brand') set brandIn(v: string | undefined) { this.brand.set(v ?? ''); this.page.set(1); }
  @Input('sort') set sortIn(v: string | undefined) { this.sort.set(v ?? ''); this.page.set(1); }

  brandHints = computed(() => {
    const b = this.brand().trim().toLowerCase();
    if (!b) return [];
    return this.svc.brands().map((x) => x.name).filter((n) => n.toLowerCase().includes(b) && n.toLowerCase() !== b).slice(0, 5);
  });

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase(), b = this.brand().trim().toLowerCase();
    const lo = this.minPrice(), hi = this.maxPrice();
    return this.svc.products().filter((p) =>
      (!this.cat() || p.category === this.cat()) &&
      p.rating >= this.minRating() &&
      (lo === null || p.price >= lo) && (hi === null || p.price <= hi) &&
      (!b || p.brand.toLowerCase().includes(b)) &&
      (!this.inStock() || p.inStock) &&
      (!q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)));
  });
  sorted = computed(() => {
    const l = [...this.filtered()];
    switch (this.sort()) {
      case 'price-asc': return l.sort((a, b) => a.price - b.price);
      case 'price-desc': return l.sort((a, b) => b.price - a.price);
      case 'rating': return l.sort((a, b) => b.rating - a.rating);
      case 'name': return l.sort((a, b) => a.name.localeCompare(b.name));
      case 'new': return l.sort((a, b) => (b.createdAt ? +new Date(b.createdAt) : 0) - (a.createdAt ? +new Date(a.createdAt) : 0) || Number(b.isNew) - Number(a.isNew));
      default: return l;
    }
  });
  total = computed(() => this.sorted().length);
  pages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  current = computed(() => Math.min(this.page(), this.pages()));
  shown = computed(() => this.sorted().slice((this.current() - 1) * this.pageSize(), this.current() * this.pageSize()));
  pageNumbers = computed(() => Array.from({ length: this.pages() }, (_, i) => i + 1));
  chips = computed<Chip[]>(() => {
    const c: Chip[] = [];
    if (this.cat()) c.push({ label: this.cat()!, clear: () => this.set(this.cat, null) });
    if (this.search().trim()) c.push({ label: `“${this.search().trim()}”`, clear: () => this.set(this.search, '') });
    if (this.minRating()) c.push({ label: `${this.minRating()}★ & up`, clear: () => this.set(this.minRating, 0) });
    if (this.minPrice() !== null || this.maxPrice() !== null) c.push({ label: `USD ${this.minPrice() ?? 0} – ${this.maxPrice() ?? '∞'}`, clear: () => { this.minPrice.set(null); this.maxPrice.set(null); this.page.set(1); } });
    if (this.brand().trim()) c.push({ label: this.brand().trim(), clear: () => this.set(this.brand, '') });
    if (this.inStock()) c.push({ label: 'In stock', clear: () => this.set(this.inStock, false) });
    return c;
  });

  set<T>(s: WritableSignal<T>, v: T): void { s.set(v); this.page.set(1); }
  goto(n: number): void { this.page.set(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  num(v: string): number | null { const n = parseFloat(v); return Number.isFinite(n) ? n : null; }
  clearAll(): void {
    this.cat.set(null); this.search.set(''); this.minRating.set(0); this.minPrice.set(null);
    this.maxPrice.set(null); this.brand.set(''); this.inStock.set(false); this.sort.set(''); this.page.set(1);
  }
}
