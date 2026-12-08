/**
 * Pin an exact photo for a product (highest priority). Key = product name exactly as shown in the shop.
 * Value = an https URL, or a file you placed in src/assets (e.g. 'assets/products/macbook-pro.jpg').
 *
 * Priority order: this map -> image supplied by the API -> photo found automatically by name -> illustrated placeholder.
 */
export const IMAGE_OVERRIDES: Record<string, string> = {
  // 'MacBook Pro 14-inch M3 Pro': 'assets/products/macbook-pro.jpg',
};
