// src/lib/cart.ts
// Pure cart helpers, kept free of React so they can be unit tested with node:test.
import type { CartItem, Product } from "../types";

export const CART_STORAGE_KEY = "fff:cart";
export const MAX_QUANTITY = 99;

/** What is saved per line. Prices are not saved: they come from the current menu on load. */
interface SavedLine {
  slug: string;
  size: string;
  quantity: number;
}

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity)));
}

/**
 * Reads what the buyer typed in a quantity box. Returns null while the box holds nothing
 * usable (empty, or mid-edit), so the cart keeps its current quantity until a real number is in.
 */
export function parseQuantityInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return value < 1 ? null : clampQuantity(value);
}

/** How many packs are in the cart, across all lines. */
export function countUnits(items: readonly { quantity: number }[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

const sameLine = (a: CartItem, b: CartItem): boolean =>
  a.id === b.id && a.size.label === b.size.label;

/** Adds a line, or raises the quantity of a matching one. Never mutates `items`. */
export function addLine(
  items: readonly CartItem[],
  line: CartItem,
): { items: CartItem[]; quantity: number } {
  const index = items.findIndex((item) => sameLine(item, line));
  if (index === -1) {
    const added = { ...line, quantity: clampQuantity(line.quantity) };
    return { items: [...items, added], quantity: added.quantity };
  }
  const existing = items[index] as CartItem;
  const quantity = clampQuantity(existing.quantity + line.quantity);
  return { items: items.map((item, i) => (i === index ? { ...item, quantity } : item)), quantity };
}

/** Sets one line's quantity (clamped to 1–99). Never mutates `items`. */
export function setLineQuantity(
  items: readonly CartItem[],
  index: number,
  quantity: number,
): CartItem[] {
  return items.map((item, i) =>
    i === index ? { ...item, quantity: clampQuantity(quantity) } : item,
  );
}

export function serializeCart(items: readonly CartItem[]): string {
  const lines: SavedLine[] = items.map((item) => ({
    slug: item.slug,
    size: item.size.label,
    quantity: item.quantity,
  }));
  return JSON.stringify(lines);
}

/**
 * Rebuilds a saved cart against the current menu. Lines whose product or size no longer
 * exists, or that can no longer be ordered, are dropped; anything malformed gives an empty cart.
 */
export function restoreCart(raw: string | null, products: readonly Product[]): CartItem[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  let items: CartItem[] = [];
  for (const entry of parsed as unknown[]) {
    if (typeof entry !== "object" || entry === null) continue;
    const { slug, size, quantity } = entry as Partial<Record<keyof SavedLine, unknown>>;
    if (typeof slug !== "string" || typeof size !== "string" || typeof quantity !== "number") {
      continue;
    }
    const product = products.find((p) => p.slug === slug);
    const productSize = product?.sizes.find((s) => s.label === size);
    if (!product || !productSize) continue;
    if (!product.inStock && !product.backorder) continue;
    items = addLine(items, { ...product, size: productSize, quantity }).items;
  }
  return items;
}
