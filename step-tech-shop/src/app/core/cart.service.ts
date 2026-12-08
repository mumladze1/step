import { Injectable, computed, signal } from '@angular/core';
import { ACCESSORY_CATEGORIES, CartItem, Customer, Order, Product } from './models';
import { load, save } from './storage';

export const FREE_SHIPPING = 100;
export const SHIPPING_FEE = 15;
export const PROMO_CODE = 'TECH20';
const round = (n: number): number => Math.round(n * 100) / 100;
const K = { items: 'step-tech-cart', promo: 'step-tech-promo', orders: 'step-tech-orders' };

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(load<CartItem[]>(K.items, []));
  readonly promo = signal<string>(load<string>(K.promo, ''));
  readonly orders = signal<Order[]>(load<Order[]>(K.orders, []));

  readonly count = computed(() => this.items().reduce((n, i) => n + i.qty, 0));
  readonly subtotal = computed(() => round(this.items().reduce((s, i) => s + i.qty * i.product.price, 0)));
  readonly discount = computed(() =>
    this.promo() === PROMO_CODE
      ? round(0.2 * this.items().filter((i) => ACCESSORY_CATEGORIES.includes(i.product.category)).reduce((s, i) => s + i.qty * i.product.price, 0))
      : 0);
  readonly net = computed(() => round(this.subtotal() - this.discount()));
  readonly shipping = computed(() => (this.items().length === 0 || this.net() >= FREE_SHIPPING ? 0 : SHIPPING_FEE));
  readonly total = computed(() => round(this.net() + this.shipping()));
  readonly freeLeft = computed(() => Math.max(0, round(FREE_SHIPPING - this.net())));

  add(p: Product, qty = 1): void {
    const list = this.items(), f = list.find((i) => i.product.id === p.id);
    this.setItems(f ? list.map((i) => (i === f ? { ...i, qty: i.qty + qty } : i)) : [...list, { product: p, qty }]);
  }
  setQty(id: string, qty: number): void {
    this.setItems(qty < 1 ? this.items().filter((i) => i.product.id !== id) : this.items().map((i) => (i.product.id === id ? { ...i, qty } : i)));
  }
  remove(id: string): void { this.setItems(this.items().filter((i) => i.product.id !== id)); }
  clear(): void { this.setItems([]); }

  /** Keeps cart snapshots in sync when a product photo is found after the item was added. */
  updateImage(id: string, image: string): void {
    if (this.items().some((i) => i.product.id === id && !i.product.image))
      this.setItems(this.items().map((i) => (i.product.id === id ? { ...i, product: { ...i.product, image } } : i)));
  }

  applyPromo(code: string): boolean {
    if (code.trim().toUpperCase() !== PROMO_CODE) return false;
    this.promo.set(PROMO_CODE); save(K.promo, PROMO_CODE); return true;
  }
  removePromo(): void { this.promo.set(''); save(K.promo, ''); }

  placeOrder(customer: Customer, payment: string): Order {
    const order: Order = {
      id: 'ST-' + Date.now().toString(36).toUpperCase(), date: new Date().toISOString(), items: this.items(),
      subtotal: this.subtotal(), discount: this.discount(), shipping: this.shipping(), total: this.total(), customer, payment,
    };
    this.orders.update((l) => [order, ...l]); save(K.orders, this.orders());
    this.clear(); this.removePromo();
    return order;
  }

  private setItems(l: CartItem[]): void { this.items.set(l); save(K.items, l); }
}
