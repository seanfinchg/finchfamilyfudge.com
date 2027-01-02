import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildOrderFormBody,
  buildVenmoLink,
  buildVenmoNote,
  isValidContact,
  makeOrderRef,
  normalizeContact,
} from "../src/lib/order.ts";

const items = [
  { name: "Chocolate Fudge", quantity: 2, size: { label: "1/2 lb" } },
  { name: "Peanut Butter Fudge", quantity: 1, size: { label: "1 lb" } },
];

const phone = "5555550100";
const handle = "@alex.example";

void test("makeOrderRef is FFF- plus six unambiguous characters", () => {
  const ref = makeOrderRef();
  assert.match(ref, /^FFF-[A-HJKMNP-Z2-9]{6}$/);
  assert.equal(
    makeOrderRef((length) => new Uint8Array(length)),
    "FFF-AAAAAA",
  );
});

void test("makeOrderRef varies between calls", () => {
  const refs = new Set(Array.from({ length: 50 }, () => makeOrderRef()));
  assert.ok(refs.size > 45);
});

void test("Venmo note carries the order code and items, never contact details", () => {
  const note = buildVenmoNote("FFF-ABC234", items);
  assert.equal(
    note,
    "Finch Family Fudge order FFF-ABC234: 2x Chocolate Fudge (1/2 lb), 1x Peanut Butter Fudge (1 lb)",
  );
  for (const contact of [phone, handle]) {
    assert.ok(!note.includes(contact));
  }
});

void test("Venmo link encodes amount and note without contact details", () => {
  const link = new URL(buildVenmoLink("FFF-ABC234", items, 42));
  assert.equal(link.origin + link.pathname, "https://venmo.com/StraightUpSean");
  assert.equal(link.searchParams.get("txn"), "pay");
  assert.equal(link.searchParams.get("amount"), "42.00");
  assert.equal(link.searchParams.get("note"), buildVenmoNote("FFF-ABC234", items));
  assert.ok(!link.href.includes(phone));
  assert.ok(!link.href.includes(encodeURIComponent(handle)));
  assert.ok(!link.href.includes("alex.example"));
});

void test("order form body carries the contact for the seller", () => {
  const body = new URLSearchParams(buildOrderFormBody("FFF-ABC234", items, 42, handle));
  assert.equal(body.get("form-name"), "order");
  assert.equal(body.get("order-ref"), "FFF-ABC234");
  assert.equal(body.get("total"), "42.00");
  assert.equal(body.get("contact"), handle);
});

void test("isValidContact accepts a 10-digit phone or an @handle", () => {
  assert.ok(isValidContact(phone));
  assert.ok(isValidContact(handle));
  assert.ok(!isValidContact("555-555-0100"));
  assert.ok(!isValidContact("alex"));
  assert.ok(!isValidContact(""));
});

void test("normalizeContact turns common phone formats into 10 digits", () => {
  for (const typed of ["(555) 555-0100", "555-555-0100", "555.555.0100", "+1 555 555 0100"]) {
    assert.equal(normalizeContact(typed), phone, typed);
    assert.ok(isValidContact(normalizeContact(typed)), typed);
  }
  assert.equal(normalizeContact(` ${handle} `), handle);
  assert.equal(normalizeContact("alex"), "alex");
  assert.ok(!isValidContact(normalizeContact("555-0100")));
  assert.ok(!isValidContact(normalizeContact("+44 20 7946 0000")));
});
