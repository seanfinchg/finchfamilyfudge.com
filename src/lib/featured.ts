// src/lib/featured.ts
// Which products the home page shows: orderable ones first (in stock, then backorder), in menu
// order, and only ones with a photo.
import type { Product } from "../types";

const rank = (p: Product): number => (p.inStock ? 0 : p.backorder ? 1 : 2);

export function featuredProducts(products: readonly Product[], count: number): Product[] {
  return products
    .filter((p) => p.images.length > 0 && rank(p) < 2)
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i)
    .slice(0, count)
    .map(({ p }) => p);
}

export function lowestPrice(product: Product): number {
  return Math.min(...product.sizes.map((s) => s.price));
}
