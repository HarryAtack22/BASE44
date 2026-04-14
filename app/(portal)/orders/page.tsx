import Link from "next/link";
import { requireCustomer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams?: { status?: string };
}) {
  const customer = await requireCustomer();
  const statusFilter = searchParams?.status?.toUpperCase();

  const orders = await prisma.order.findMany({
    where: {
      customerId: customer.id,
      ...(statusFilter && statusFilter !== "ALL"
        ? { status: statusFilter as never }
        : {}),
    },
    include: { items: true },
    orderBy: { orderDate: "desc" },
  });

  const filters = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "SCHEDULED",
    "IN_TRANSIT",
    "DELIVERED",
    "CANCELLED",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Orders</h1>
        <p className="text-sm text-ink-500">
          {orders.length} {orders.length === 1 ? "order" : "orders"} shown.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = (statusFilter ?? "ALL") === f;
          return (
            <Link
              key={f}
              href={f === "ALL" ? "/orders" : `/orders?status=${f.toLowerCase()}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-wb-500 bg-wb-50 text-wb-700"
                  : "border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
              }`}
            >
              {f.replace("_", " ")}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="card p-10 text-center text-sm text-ink-500">
          No orders match this filter.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-500">
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Placed</th>
                <th className="px-5 py-3">Delivery</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-ink-50 hover:bg-sand-50/60">
                  <td className="px-5 py-4">
                    <div className="font-medium text-ink-900">{o.orderNumber}</div>
                    <div className="text-xs text-ink-500">
                      {o.items.length} {o.items.length === 1 ? "line" : "lines"}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {o.orderDate.toLocaleDateString("en-GB")}
                  </td>
                  <td className="px-5 py-4">
                    {(o.scheduledDelivery ?? o.requestedDelivery).toLocaleDateString(
                      "en-GB"
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-4 text-right font-medium">
                    {formatGBP(o.total)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/orders/${o.id}`}
                      className="text-xs font-medium text-wb-600 hover:underline"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
