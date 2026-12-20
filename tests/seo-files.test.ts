import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { products } from "../src/data/products.ts";
import { SITE_URL } from "../src/lib/meta.ts";

const redirects = readFileSync("public/_redirects", "utf8");
const sitemap = readFileSync("public/sitemap.xml", "utf8");
const robots = readFileSync("public/robots.txt", "utf8");

const rules = redirects
  .split("\n")
  .filter((line) => line.trim() && !line.startsWith("#"))
  .map((line) => line.trim().split(/\s+/));

void test("every product page is served with 200", () => {
  for (const { slug } of products) {
    const rule = rules.find(([from]) => from === `/products/${slug}`);
    assert.deepEqual(rule?.slice(1), ["/index.html", "200"], slug);
  }
});

void test("the catch-all comes last and returns 404", () => {
  assert.deepEqual(rules.at(-1), ["/*", "/index.html", "404"]);
  assert.equal(rules.filter(([from]) => from === "/*").length, 1);
});

void test("the sitemap lists every product and robots.txt points at it", () => {
  for (const { slug } of products) {
    assert.ok(sitemap.includes(`<loc>${SITE_URL}/products/${slug}</loc>`), slug);
  }
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
});
