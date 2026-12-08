export const environment = {
  // Requests go through the dev-server proxy (see proxy.conf.json), which forwards to
  // https://shopapi.stepacademy.ge and adds the API key header server-side.
  apiBaseUrl: '/shop-api',
  // Tried in order until one returns a list of products.
  productPaths: ['/api/products', '/products', '/api/Products', '/api/v1/products', '/Products'],
  categoryPaths: ['/api/categories', '/categories', '/api/Categories', '/api/v1/categories'],
  brandPaths: ['/api/brands', '/brands', '/api/Brands', '/api/v1/brands'],
};
