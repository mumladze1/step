import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product } from './models';
import { SAMPLE_PRODUCTS } from './sample-data';
import { ImageService } from './image.service';
import { CartService } from './cart.service';

type Obj = Record<string, any>;
type Lookup = Map<string, string>;

const pick = (o: Obj, ...keys: string[]): any => {
  for (const k of keys) if (o?.[k] !== undefined && o[k] !== null) return o[k];
  return undefined;
};
const toArray = (raw: any): Obj[] => {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    for (const k of ['data', 'items', 'content', 'results', 'products', 'value', 'records']) {
      if (Array.isArray(raw[k])) return raw[k];
      if (raw[k] && Array.isArray(raw[k].items)) return raw[k].items;
    }
  }
  return [];
};
const nameOf = (v: any, map: Lookup): string => {
  if (v === undefined || v === null) return '';
  if (typeof v === 'object') return String(v.name ?? v.title ?? map.get(String(v.id ?? '')) ?? '');
  return map.get(String(v)) ?? String(v);
};

function normalize(raw: Obj, i: number, cats: Lookup, brands: Lookup): Product {
  const imgs = pick(raw, 'images', 'imageUrls', 'photos', 'pictures');
  const first = Array.isArray(imgs) ? (typeof imgs[0] === 'string' ? imgs[0] : imgs[0]?.url ?? imgs[0]?.imageUrl) : undefined;
  const image = pick(raw, 'image', 'imageUrl', 'imageURL', 'thumbnail', 'thumbnailUrl', 'img', 'photo', 'picture') ?? first;
  const flag = pick(raw, 'inStock', 'isInStock', 'available', 'isAvailable');
  const qty = pick(raw, 'stock', 'stockQuantity', 'quantity', 'qty', 'unitsInStock');
  const r = pick(raw, 'rating', 'averageRating', 'avgRating', 'stars');
  const rating = Number(typeof r === 'object' && r ? r.average ?? r.rate ?? 0 : r ?? 0);
  return {
    id: String(pick(raw, 'id', '_id', 'productId', 'sku') ?? i),
    name: String(pick(raw, 'name', 'title', 'productName') ?? ''),
    category: nameOf(pick(raw, 'category', 'categoryName', 'productCategory', 'categoryId'), cats),
    brand: nameOf(pick(raw, 'brand', 'brandName', 'manufacturer', 'brandId'), brands),
    price: Number(pick(raw, 'price', 'unitPrice', 'cost', 'amount') ?? 0) || 0,
    rating: Number.isFinite(rating) ? rating : 0,
    image: typeof image === 'string' ? image : undefined,
    inStock: flag !== undefined ? !!flag : qty !== undefined ? Number(qty) > 0 : true,
    isNew: !!pick(raw, 'isNew', 'new', 'isNewArrival'),
    featured: !!pick(raw, 'isFeatured', 'featured'),
    createdAt: pick(raw, 'createdAt', 'created', 'dateAdded', 'createdDate'),
  };
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private images = inject(ImageService);
  private cart = inject(CartService);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);

  readonly categories = computed(() => {
    const m = new Map<string, number>();
    for (const p of this.products()) if (p.category) m.set(p.category, (m.get(p.category) ?? 0) + 1);
    return [...m].map(([name, count]) => ({ name, count }));
  });
  readonly featured = computed(() => {
    const all = this.products(), f = all.filter((p) => p.featured);
    return (f.length ? f : [...all].sort((a, b) => b.rating - a.rating)).slice(0, 4);
  });
  readonly newArrivals = computed(() => {
    const all = this.products(), n = all.filter((p) => p.isNew);
    if (n.length) return n.slice(0, 4);
    const dated = [...all].filter((p) => p.createdAt).sort((a, b) => +new Date(b.createdAt!) - +new Date(a.createdAt!));
    return (dated.length ? dated : [...all].reverse()).slice(0, 4);
  });

  readonly topRated = computed(() => [...this.products()].filter((p) => p.inStock).sort((a, b) => b.rating - a.rating).slice(0, 8));
  readonly brands = computed(() => {
    const m = new Map<string, number>();
    for (const p of this.products()) if (p.brand) m.set(p.brand, (m.get(p.brand) ?? 0) + 1);
    return [...m].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  });

  constructor() { void this.load(); }

  private async get(paths: string[]): Promise<Obj[]> {
    for (const p of paths) {
      try {
        const list = toArray(await firstValueFrom(this.http.get<unknown>(environment.apiBaseUrl + p).pipe(timeout(8000))));
        if (list.length) return list;
      } catch (e) { console.warn(`[STEP TECH] GET ${p} failed`, e); }
    }
    return [];
  }
  private lookup(rows: Obj[]): Lookup {
    const m: Lookup = new Map();
    for (const r of rows) { const n = pick(r, 'name', 'title'); if (n !== undefined) m.set(String(pick(r, 'id', '_id') ?? n), String(n)); }
    return m;
  }

  private async load(): Promise<void> {
    const rows = await this.get(environment.productPaths);
    if (rows.length) {
      const [c, b] = await Promise.all([this.get(environment.categoryPaths), this.get(environment.brandPaths)]);
      const cats = this.lookup(c), brands = this.lookup(b);
      const list = rows.map((r, i) => normalize(r, i, cats, brands)).filter((p) => p.name);
      if (list.length) {
        console.info(`[STEP TECH] Loaded ${list.length} products from the API.`);
        this.publish(list); return;
      }
    }
    console.warn('[STEP TECH] API not reachable or unrecognised response - showing built-in sample products. See README ("Connecting the API").');
    this.publish(SAMPLE_PRODUCTS);
  }

  /** Shows products immediately (with any cached photos), then looks up missing photos in the background. */
  private publish(list: Product[]): void {
    this.products.set(list.map((p) => ({ ...p, image: this.images.override(p) ?? p.image ?? this.images.cached(p) })));
    this.loading.set(false);
    void this.enrichImages();
  }

  private async enrichImages(): Promise<void> {
    const seen = new Set<string>();
    const queue = [...this.featured(), ...this.newArrivals(), ...this.products()].filter((p) => !p.image && !seen.has(p.id) && !!seen.add(p.id));
    let i = 0;
    const worker = async (): Promise<void> => {
      while (i < queue.length) {
        const p = queue[i++];
        const url = await this.images.find(p);
        if (url) {
          this.products.update((l) => l.map((x) => (x.id === p.id && !x.image ? { ...x, image: url } : x)));
          this.cart.updateImage(p.id, url);
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  }
}
