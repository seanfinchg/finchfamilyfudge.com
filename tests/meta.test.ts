import assert from "node:assert/strict";
import { test } from "node:test";

import { absoluteUrl, pageTitle, SITE_NAME } from "../src/lib/meta.ts";

void test("pageTitle puts the page first and the site name last", () => {
  assert.equal(pageTitle("Peppermint Fudge"), "Peppermint Fudge | Finch Family Fudge");
});

void test("pageTitle without a page is the site name", () => {
  assert.equal(pageTitle(), SITE_NAME);
  assert.equal(pageTitle(""), SITE_NAME);
});

void test("absoluteUrl prefixes the live origin and passes absolute URLs through", () => {
  assert.equal(absoluteUrl("/products"), "https://finchfamilyfudge.com/products");
  assert.equal(absoluteUrl("about"), "https://finchfamilyfudge.com/about");
  assert.equal(absoluteUrl("https://example.com/a.jpg"), "https://example.com/a.jpg");
});
