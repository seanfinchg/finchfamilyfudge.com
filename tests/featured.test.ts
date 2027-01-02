import assert from "node:assert/strict";
import { test } from "node:test";

import { featuredProducts, lowestPrice } from "../src/lib/featured.ts";
import type { Product } from "../src/types.ts";

// Synthetic products, not the real menu.
const make = (id: number, over: Partial<Product>): Product => ({
  id,
  name: `Test ${id}`,
  slug: `test-${id}`,
  description: "",
  images: [`/images/test-${id}.jpg`],
  sizes: [
    { label: "2 Pack", price: 10, estimatedSize: "8oz" },
    { label: "1 Pack", price: 5, estimatedSize: "4oz" },
  ],
  inStock: true,
  ...over,
});

void test("featuredProducts puts in-stock first, then backorder, and skips the rest", () => {
  const list = [
    make(1, { inStock: false, backorder: true }),
    make(2, {}),
    make(3, { inStock: false, backorder: false }),
    make(4, { images: [] }),
    make(5, {}),
  ];
  assert.deepEqual(
    featuredProducts(list, 3).map((p) => p.id),
    [2, 5, 1],
  );
  assert.deepEqual(
    featuredProducts(list, 1).map((p) => p.id),
    [2],
  );
});

void test("lowestPrice is the cheapest size", () => {
  assert.equal(lowestPrice(make(1, {})), 5);
});
