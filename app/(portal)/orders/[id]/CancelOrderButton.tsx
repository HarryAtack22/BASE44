"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function confirmCancel() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reason || undefined }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error ?? "Unable to cancel order");
        return;
      }
      setOpen(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-danger text-xs">
        Cancel order
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-ink-900">
              Cancel this order?
            </h3>
            <p className="mt-2 text-sm text-ink-600">
              Cancellation is only possible while the order is Pending,
              Confirmed or Scheduled. This action cannot be undone.
            </p>
            <div className="mt-4">
              <label className="label" htmlFor="reason">
                Reason (optional)
              </label>
              <textarea
                id="reason"
                rows={3}
                className="input"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Let us know why you're cancelling."
              />
            </div>
            {error && (
              <div className="mt-3 rounded-md border border-wb-200 bg-wb-50 px-3 py-2 text-sm text-wb-700">
                {error}
              </div>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="btn-outline text-sm"
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Keep order
              </button>
              <button
                className="btn-danger text-sm"
                onClick={confirmCancel}
                disabled={loading}
              >
                {loading ? "Cancelling..." : "Confirm cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
