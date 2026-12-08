export interface Product {
  id: string; name: string; category: string; brand: string; price: number; rating: number;
  image?: string; inStock: boolean; isNew: boolean; featured: boolean; createdAt?: string;
}
export interface CartItem { product: Product; qty: number; }
export interface Customer { name: string; email: string; phone: string; address: string; city: string; }
export interface Order { id: string; date: string; items: CartItem[]; subtotal: number; discount: number; shipping: number; total: number; customer: Customer; payment: string; }
export interface Review { name: string; rating: number; text: string; date: string; }
/** Categories the TECH20 promo ("20% off all accessories") applies to. */
export const ACCESSORY_CATEGORIES = ['Keyboards & Mice', 'Headphones & Audio'];

const ICONS: Record<string, string> = {
  laptops: 'laptop', smartphones: 'smartphone', monitors: 'monitor', 'keyboards & mice': 'keyboard',
  'headphones & audio': 'headphones', 'graphics cards': 'cpu', storage: 'hard-drive', networking: 'wifi',
};
export const categoryIcon = (name: string): string => ICONS[name.toLowerCase()] ?? 'box';
