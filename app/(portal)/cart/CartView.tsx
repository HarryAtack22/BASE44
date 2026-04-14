"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatGBP } from "@/lib/money";

type Line = {
  productId: string;
  sku: string;
  name: string;
  colour: string;
  packSize: number;
  quantity: number;
  unitBasePrice: number;
  unitNetPrice: number;
  lineTotal: number;
};

export default function CartView({
  lines,
  subtotal,
  discount,
  total,
  discountPercent,
  defaultShipping,
}: {
  lines: Line[];
  subtotal: number;
  discount: number;
  total: number;
  discountPercent: number;
  defaultShipping: string;
}) {
  const router = useRouter();
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 3);
  const minDateStr = minDate.toISOString().slice(0, 10);

  const [requestedDelivery, setRequestedDelivery] = useState(minDateStr);
  const [shipping, setShipping] = useState(defaultShipping);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function updateQty(productId: string, quantity: number) {
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    router.refresh();
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/cart/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestedDelivery: new Date(requestedDelivery).toISOString(),
          shippingAddress: shipping,
          notes: notes || undefined,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error ?? "Unable to place order");
        return;
      }
      router.push(`/orders/${body.orderId}`);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-ink-900">Your cart</h1>
        <div className="card flex flex-col items-center gap-3 p-10 text-center">
          <div className="text-sm text-ink-500">Your cart is empty.</div>
          <Link href="/products" className="btn-primary text-sm">
            Browse catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Your cart</h1>
        <p className="text-sm text-ink-500">
          {discountPercent}% contract discount applied. Excludes VAT.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-500">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3 text-right">Price / pack</th>
                <th className="px-5 py-3 text-right">Qty (packs)</th>
                <th className="px-5 py-3 text-right">Line total</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.productId} className="border-b border-ink-50">
                  <td className="px-5 py-4">
                    <div className="font-medium text-ink-900">{l.name}</div>
                    <div className="text-xs text-ink-500">
                      {l.sku} · {l.colour} · {l.packSize}/pack
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="text-xs text-ink-400 line-through">
                      {formatGBP(l.unitBasePrice)}
                    </div>
                    <div className="font-medium">
                      {formatGBP(l.unitNetPrice)}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center rounded-md border border-ink-200">
                      <button
                        className="px-2 py-1 text-ink-600 hover:bg-ink-50"
                        onClick={() => updateQty(l.productId, l.quantity - 1)}
                        aria-label="Decrease"
                      >
                        −
                      </button>
                      <span className="min-w-[2.25rem] px-2 text-center text-sm">
                        {l.quantity}
                      </span>
                      <button
                        className="px-2 py-1 text-ink-600 hover:bg-ink-50"
                        onClick={() => updateQty(l.productId, l.quantity + 1)}
                        aria-label="Increase"
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="mt-1 block text-xs text-wb-600 hover:underline"
                      onClick={() => updateQty(l.productId, 0)}
                    >
                      Remove
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right font-medium">
                    {formatGBP(l.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form className="card space-y-4 p-6" onSubmit={placeOrder}>
          <h2 className="text-base font-semibold text-ink-900">
            Place order
          </h2>

          <div>
            <label className="label" htmlFor="date">
              Requested delivery date
            </label>
            <input
              id="date"
              type="date"
              className="input"
              min={minDateStr}
              value={requestedDelivery}
              onChange={(e) => setRequestedDelivery(e.target.value)}
              required
            />
            <p className="mt-1 text-[11px] text-ink-500">
              Minimum 3 working days lead time.
            </p>
          </div>

          <div>
            <label className="label" htmlFor="addr">
              Shipping address
            </label>
            <textarea
              id="addr"
              rows={4}
              className="input resize-y"
              value={shipping}
              onChange={(e) => setShipping(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="notes">
              Delivery notes (optional)
            </label>
            <textarea
              id="notes"
              rows={2}
              className="input resize-y"
              placeholder="Access, site contact, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="space-y-1 border-t border-ink-100 pt-4 text-sm">
            <Row label="Subtotal" value={formatGBP(subtotal)} />
            <Row
              label={`Discount (${discountPercent}%)`}
              value={`−${formatGBP(discount)}`}
              highlight
            />
            <Row label="VAT" value="calculated on invoice" muted />
            <div className="mt-2 flex items-center justify-between border-t border-ink-100 pt-3">
              <div className="text-base font-semibold text-ink-900">
                Total (ex VAT)
              </div>
              <div className="text-base font-semibold text-ink-900">
                {formatGBP(total)}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-md border border-wb-200 bg-wb-50 px-3 py-2 text-sm text-wb-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={submitting}
          >
            {submitting ? "Placing order..." : "Confirm & place order"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
  muted,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? "text-ink-400" : "text-ink-600"}>{label}</span>
      <span
        className={
          highlight
            ? "font-medium text-wb-600"
            : muted
              ? "text-ink-400"
              : "font-medium text-ink-900"
        }
      >
        {value}
      </span>
    </div>
  );
}
