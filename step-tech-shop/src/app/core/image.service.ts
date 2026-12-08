import { Injectable } from '@angular/core';
import { Product } from './models';
import { IMAGE_OVERRIDES } from './image-overrides';
import { BUNDLED_PRODUCTS } from './bundled-images';
import { load, save } from './storage';

interface Entry { u: string | null; t: number; }

const KEY = 'step-tech-images-v1';
const NO_MATCH_TTL = 7 * 24 * 3600 * 1000;
const API = 'https://en.wikipedia.org/w/api.php';
const STOP = new Set(['the', 'and', 'for', 'with', 'pack', 'inch', 'gen', 'wi', 'fi']);

const tokens = (s: string): string[] => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const keyOf = (p: Product): string => `${p.brand}|${p.name}`.toLowerCase();

/**
 * Finds a product photo by name using the Wikipedia/Wikimedia search API (freely licensed images, CORS-enabled).
 * Only strict title matches are accepted, so a missing/ambiguous product keeps the illustrated placeholder
 * instead of showing a wrong picture. Results are cached in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class ImageService {
  private cache = load<Record<string, Entry>>(KEY, {});

  /** A photo you pinned yourself (image-overrides.ts) - always wins. */
  override(p: Product): string | undefined { return IMAGE_OVERRIDES[p.name]; }

  /** Photo bundled with the project: the bundled name's words must all appear in the product name (longest match wins). */
  private bundled(p: Product): string | undefined {
    const have = new Set(tokens(p.name));
    let best: [number, string] | undefined;
    for (const [name, file] of BUNDLED_PRODUCTS) {
      const t = tokens(name);
      if (t.length >= 2 && t.every((w) => have.has(w)) && (!best || t.length > best[0])) best = [t.length, file];
    }
    return best ? `assets/products/${best[1]}.jpg` : undefined;
  }

  /** Instant lookup: pinned -> bundled -> previously found online. */
  cached(p: Product): string | undefined {
    return this.override(p) ?? this.bundled(p) ?? this.cache[keyOf(p)]?.u ?? undefined;
  }

  async find(p: Product): Promise<string | null> {
    const hit = this.cached(p);
    if (hit) return hit;
    const prev = this.cache[keyOf(p)];
    if (prev && Date.now() - prev.t < NO_MATCH_TTL) return null;

    let definitive = true;
    for (const q of this.queries(p)) {
      try {
        const url = await this.search(q, p);
        if (url) { this.remember(p, url); return url; }
      } catch { definitive = false; break; } // offline / blocked: don't remember a miss
    }
    if (definitive) this.remember(p, null);
    return null;
  }

  private queries(p: Product): string[] {
    const clean = p.name.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
    const simple = clean
      .replace(/wi-?fi\s*\d+e?/gi, ' ')
      .split(/\s+/)
      .filter((w) => w && !/^\d+(\.\d+)?-?(inch|in|tb|gb|mm|hz)$/i.test(w) && !/^(nvme|ssd|hdd|mesh)$/i.test(w))
      .join(' ');
    const words = simple.split(' ');
    return [...new Set([clean, simple, words.slice(0, 3).join(' '), words.slice(0, 2).join(' ')])].filter((q) => q.length > 2).slice(0, 4);
  }

  private accept(title: string, src: string, p: Product): boolean {
    const s = src.toLowerCase();
    if (/logo|icon|flag|symbol|wordmark|\.svg/.test(s)) return false;
    const name = new Set(tokens(p.name)), brand = new Set(tokens(p.brand));
    const titleTok = tokens(title).filter((t) => !STOP.has(t));
    const titleNonBrand = titleTok.filter((t) => !brand.has(t));
    const sharedNonBrand = titleNonBrand.filter((t) => name.has(t));
    return sharedNonBrand.length >= 1 && sharedNonBrand.length >= Math.min(2, titleNonBrand.length);
  }

  private async search(q: string, p: Product): Promise<string | null> {
    const url = `${API}?action=query&format=json&origin=*&generator=search&gsrnamespace=0&gsrlimit=5&gsrsearch=${encodeURIComponent(q)}` +
      '&prop=pageimages&piprop=thumbnail&pithumbsize=720&pilimit=5';
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      const pages = (Object.values(j?.query?.pages ?? {}) as any[]).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
      for (const pg of pages) {
        const src = pg?.thumbnail?.source as string | undefined;
        if (src && this.accept(String(pg.title ?? ''), src, p)) return src;
      }
      return null;
    } finally { clearTimeout(timer); }
  }

  private remember(p: Product, u: string | null): void {
    this.cache[keyOf(p)] = { u, t: Date.now() };
    save(KEY, this.cache);
  }
}
