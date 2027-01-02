// src/lib/order.ts
// Pure order helpers, kept free of React so they can be unit tested with node:test.

export const VENMO_RECIPIENT = "StraightUpSean";
export const ORDER_FORM_NAME = "order";

// No 0/O, 1/I/L: the buyer may read the code aloud or retype it.
const REF_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const REF_LENGTH = 6;

export interface OrderLine {
  name: string;
  quantity: number;
  size: { label: string };
}

type RandomBytes = (length: number) => ArrayLike<number>;

const defaultRandom: RandomBytes = (length) => crypto.getRandomValues(new Uint8Array(length));

/** A short opaque order code such as "FFF-7K3Q9M". Carries no buyer data. */
export function makeOrderRef(random: RandomBytes = defaultRandom): string {
  const bytes = random(REF_LENGTH);
  let code = "";
  for (let i = 0; i < REF_LENGTH; i++) {
    code += REF_ALPHABET.charAt((bytes[i] ?? 0) % REF_ALPHABET.length);
  }
  return `FFF-${code}`;
}

/**
 * Tidies what the buyer typed before it is checked and sent: a phone number written as
 * "(555) 555-0100", "555.555.0100" or "+1 555 555 0100" becomes "5555550100". Handles and
 * anything else are returned trimmed but otherwise unchanged.
 */
export function normalizeContact(contact: string): string {
  const trimmed = contact.trim();
  if (trimmed.startsWith("@")) return trimmed;
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
}

export function isValidContact(contact: string): boolean {
  return /^\d{10}$/.test(contact) || /^@[a-zA-Z0-9._]+$/.test(contact);
}

export function summarizeOrder(items: readonly OrderLine[]): string {
  return items.map((item) => `${item.quantity}x ${item.name} (${item.size.label})`).join(", ");
}

/**
 * The Venmo payment note. Venmo notes are visible to others when a payment is public, so the
 * note holds only the order code and the items, never the buyer's phone number or handle.
 */
export function buildVenmoNote(orderRef: string, items: readonly OrderLine[]): string {
  return `Finch Family Fudge order ${orderRef}: ${summarizeOrder(items)}`;
}

export function buildVenmoLink(
  orderRef: string,
  items: readonly OrderLine[],
  total: number,
): string {
  const params = new URLSearchParams({
    txn: "pay",
    amount: total.toFixed(2),
    note: buildVenmoNote(orderRef, items),
  });
  return `https://venmo.com/${VENMO_RECIPIENT}?${params.toString()}`;
}

/**
 * The private order record for the seller: a Netlify Forms submission (form "order", declared
 * statically in index.html). This is the only place the buyer's contact details go.
 */
export function buildOrderFormBody(
  orderRef: string,
  items: readonly OrderLine[],
  total: number,
  contact: string,
): string {
  return new URLSearchParams({
    "form-name": ORDER_FORM_NAME,
    "order-ref": orderRef,
    items: summarizeOrder(items),
    total: total.toFixed(2),
    contact,
  }).toString();
}
