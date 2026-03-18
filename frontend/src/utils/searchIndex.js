import Fuse from 'fuse.js';
import products from '../data/products.json';

const fuseOptions = {
  keys: [
    { name: 'name', weight: 0.5 },
    { name: 'brand', weight: 0.3 },
    { name: 'category', weight: 0.2 }
  ],
  threshold: 0.35,
  includeScore: true,
  minMatchCharLength: 2,
  ignoreLocation: true
};

const fuse = new Fuse(products, fuseOptions);

/**
 * Search products by query string.
 * Returns array of { item, score } sorted by relevance.
 */
export function searchProducts(query) {
  if (!query || query.trim().length < 2) return [];
  return fuse.search(query.trim()).map(result => ({
    ...result.item,
    _score: result.score
  }));
}

/**
 * Get a product by its ID.
 */
export function getProductById(id) {
  return products.find(p => p.id === id) || null;
}

/**
 * Get a product by barcode.
 */
export function getProductByBarcode(barcode) {
  return products.find(p => p.barcode === barcode) || null;
}

/**
 * Get all products in a category.
 */
export function getProductsByCategory(category) {
  return products.filter(p => p.category === category);
}

/**
 * Get total product count.
 */
export function getProductCount() {
  return products.length;
}

export { products };
