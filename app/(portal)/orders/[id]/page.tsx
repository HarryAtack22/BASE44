import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCustomer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";
import CancelOrderButton from "./CancelOrderButton";

const CANCELLABLE = ["PENDING", "CONFIRMED", "SCHEDULED"];

export default async function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const customer = await requireCustomer();
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true },
  });
  if (!order || order.customerId !== customer.id) notFound();

  const canCancel = CANCELLABLE.includes(order.status);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-xs font-medium text-wb-600 hover:underline"
          >
            ← Back to orders
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-ink-900">
            Order {order.orderNumber}
          </h1>
          <div className="mt-1 flex items-center gap-3">
            <StatusBadge status={order.status} />
            <span className="text-xs text-ink-500">
              Placed {order.orderDate.toLocaleDateString("en-GB")}
            </span>
          </div>
        </div>
        {canCancel && <CancelOrderButton orderId={order.id} />}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="border-b border-ink-100 p-5">
            <h2 className="text-base font-semibold text-ink-900">Line items</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-500">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3 text-right">Unit base</th>
                <th className="px-5 py-3 text-right">Disc %</th>
                <th className="px-5 py-3 text-right">Unit net</th>
                <th className="px-5 py-3 text-right">Qty</th>
                <th className="px-5 py-3 text-right">Line total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id} className="border-b border-ink-50">
                  <td className="px-5 py-4">
                    <div className="font-medium text-ink-900">{i.name}</div>
                    <div className="text-xs text-ink-500">{i.sku}</div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {formatGBP(i.unitBasePrice)}
                  </td>
                  <td className="px-5 py-4 text-right text-wb-600">
                    {i.discountPercent}%
                  </td>
                  <td className="px-5 py-4 text-right">
                    {formatGBP(i.unitNetPrice)}
                  </td>
                  <td className="px-5 py-4 text-right">{i.quantity}</td>
                  <td className="px-5 py-4 text-right font-medium">
                    {formatGBP(i.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5} className="px-5 py-3 text-right text-ink-600">
                  Subtotal
                </td>
                <td className="px-5 py-3 text-right">
                  {formatGBP(order.subtotal)}
                </td>
              </tr>
              <tr>
                <td colSpan={5} className="px-5 py-3 text-right text-ink-600">
                  Discount
                </td>
                <td className="px-5 py-3 text-right text-wb-600">
                  −{formatGBP(order.discountTotal)}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={5}
                  className="border-t border-ink-100 px-5 py-3 text-right text-base font-semibold text-ink-900"
                >
                  Total (ex VAT)
                </td>
                <td className="border-t border-ink-100 px-5 py-3 text-right text-base font-semibold text-ink-900">
                  {formatGBP(order.total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink-900">Delivery</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-xs text-ink-500">Requested date</dt>
                <dd>{order.requestedDelivery.toLocaleDateString("en-GB")}</dd>
              </div>
              {order.scheduledDelivery && (
                <div>
                  <dt className="text-xs text-ink-500">Scheduled date</dt>
                  <dd className="font-medium text-ink-900">
                    {order.scheduledDelivery.toLocaleDateString("en-GB")}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-ink-500">Ship to</dt>
                <dd className="whitespace-pre-line text-ink-700">
                  {order.shippingAddress}
                </dd>
              </div>
            </dl>
          </div>

          {order.notes && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-ink-900">Notes</h3>
              <p className="mt-2 whitespace-pre-line text-sm text-ink-600">
                {order.notes}
              </p>
            </div>
          )}

          {order.status === "CANCELLED" && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-ink-900">Cancellation</h3>
              <p className="mt-2 text-sm text-ink-600">
                Cancelled{" "}
                {order.cancelledAt?.toLocaleDateString("en-GB") ?? "—"}
                {order.cancelReason && <> · {order.cancelReason}</>}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
