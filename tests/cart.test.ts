import assert from "node:assert/strict";
import { test } from "node:test";

import {
  MAX_QUANTITY,
  addLine,
  clampQuantity,
  countUnits,
  parseQuantityInput,
  restoreCart,
  serializeCart,
  setLineQuantity,
} from "../src/lib/cart.ts";
import type { CartItem, Product } from "../src/types.ts";

// Synthetic menu: not the real product list, so these tests survive menu changes.
const menu: Product[] = [
  {
    id: 1,
    name: "Test Chocolate",
    slug: "test-chocolate",
    description: "",
    images: [],
    sizes: [
      { label: "1 Pack", price: 5, estimatedSize: "4oz" },
      { label: "2 Pack", price: 10, estimatedSize: "8oz" },
    ],
    inStock: true,
  },
  {
    id: 2,
    name: "Test Sold Out",
    slug: "test-sold-out",
    description: "",
    images: [],
    sizes: [{ label: "1 Pack", price: 5, estimatedSize: "4oz" }],
    inStock: false,
    backorder: false,
  },
];

const line = (sizeIndex: number, quantity: number): CartItem => {
  const product = menu[0] as Product;
  return { ...product, size: product.sizes[sizeIndex] as Product["sizes"][number], quantity };
};

void test("clampQuantity keeps quantities between 1 and the maximum", () => {
  assert.equal(clampQuantity(3), 3);
  assert.equal(clampQuantity(0), 1);
  assert.equal(clampQuantity(-4), 1);
  assert.equal(clampQuantity(2.7), 2);
  assert.equal(clampQuantity(Number.NaN), 1);
  assert.equal(clampQuantity(1e9), MAX_QUANTITY);
});

void test("addLine merges the same product and size without mutating the input", () => {
  const first = addLine([], line(0, 1));
  const second = addLine(first.items, line(0, 2));
  assert.equal(second.items.length, 1);
  assert.equal(second.quantity, 3);
  assert.equal(first.items[0]?.quantity, 1, "earlier cart state is untouched");

  const third = addLine(second.items, line(1, 1));
  assert.equal(third.items.length, 2, "a different size is its own line");
});

void test("setLineQuantity changes one line and clamps it", () => {
  const items = [line(0, 1), line(1, 1)];
  const next = setLineQuantity(items, 1, 500);
  assert.equal(next[1]?.quantity, MAX_QUANTITY);
  assert.equal(next[0], items[0]);
  assert.equal(items[1]?.quantity, 1);
});

void test("a saved cart round-trips and takes prices from the current menu", () => {
  const saved = serializeCart([line(0, 2), line(1, 1)]);
  assert.doesNotMatch(saved, /price/, "prices are not stored");
  const restored = restoreCart(saved, menu);
  assert.deepEqual(
    restored.map((i) => [i.slug, i.size.label, i.size.price, i.quantity]),
    [
      ["test-chocolate", "1 Pack", 5, 2],
      ["test-chocolate", "2 Pack", 10, 1],
    ],
  );
});

void test("restoreCart drops stale, unorderable and malformed lines", () => {
  const raw = JSON.stringify([
    { slug: "gone", size: "1 Pack", quantity: 1 },
    { slug: "test-chocolate", size: "5 Pack", quantity: 1 },
    { slug: "test-sold-out", size: "1 Pack", quantity: 1 },
    { slug: "test-chocolate", size: "1 Pack", quantity: "two" },
    null,
    { slug: "test-chocolate", size: "1 Pack", quantity: 4 },
  ]);
  const restored = restoreCart(raw, menu);
  assert.equal(restored.length, 1);
  assert.equal(restored[0]?.quantity, 4);

  assert.deepEqual(restoreCart(null, menu), []);
  assert.deepEqual(restoreCart("not json", menu), []);
  assert.deepEqual(restoreCart('{"slug":"x"}', menu), []);
});

void test("parseQuantityInput waits for a whole number from 1 up and caps it", () => {
  assert.equal(parseQuantityInput(""), null);
  assert.equal(parseQuantityInput("0"), null);
  assert.equal(parseQuantityInput("-2"), null);
  assert.equal(parseQuantityInput("2.5"), null);
  assert.equal(parseQuantityInput("abc"), null);
  assert.equal(parseQuantityInput("4"), 4);
  assert.equal(parseQuantityInput(" 12 "), 12);
  assert.equal(parseQuantityInput("100000"), MAX_QUANTITY);
});

void test("countUnits adds up quantities across lines", () => {
  assert.equal(countUnits([]), 0);
  assert.equal(countUnits([{ quantity: 2 }, { quantity: 3 }]), 5);
});
