/**
 * Pricing helpers. All prices are in GBP.
 *
 * Customer discount is applied server-side — never trust client-computed
 * prices when creating orders.
 */

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

export function formatGBP(n: number) {
  return gbp.format(n);
}

export function applyDiscount(basePrice: number, discountPercent: number) {
  const clamped = Math.max(0, Math.min(100, discountPercent));
  return round2(basePrice * (1 - clamped / 100));
}

export function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function generateOrderNumber() {
  const n = Math.floor(10000 + Math.random() * 90000);
  return `SO-${n}`;
}
