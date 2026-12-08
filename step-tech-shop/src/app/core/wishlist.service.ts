import { Injectable, computed, signal } from '@angular/core';
import { load, save } from './storage';

const KEY = 'step-tech-wishlist';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  readonly ids = signal<string[]>(load<string[]>(KEY, []));
  readonly count = computed(() => this.ids().length);
  has(id: string): boolean { return this.ids().includes(id); }
  /** Returns true when the product was added. */
  toggle(id: string): boolean {
    const had = this.has(id);
    this.ids.update((l) => (had ? l.filter((x) => x !== id) : [...l, id]));
    save(KEY, this.ids());
    return !had;
  }
}
