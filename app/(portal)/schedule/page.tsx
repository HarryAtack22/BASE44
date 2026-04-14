import Link from "next/link";
import { requireCustomer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";

export default async function SchedulePage() {
  const customer = await requireCustomer();

  const orders = await prisma.order.findMany({
    where: {
      customerId: customer.id,
      status: { in: ["CONFIRMED", "SCHEDULED", "IN_TRANSIT", "PENDING"] },
    },
    include: { items: true },
    orderBy: { requestedDelivery: "asc" },
  });

  // Group by week
  const groups = new Map<
    string,
    { label: string; orders: typeof orders }
  >();
  for (const o of orders) {
    const d = o.scheduledDelivery ?? o.requestedDelivery;
    const key = weekKey(d);
    if (!groups.has(key))
      groups.set(key, { label: weekLabel(d), orders: [] });
    groups.get(key)!.orders.push(o);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">
          Delivery schedule
        </h1>
        <p className="text-sm text-ink-500">
          Upcoming deliveries across all open orders.
        </p>
      </div>

      {groups.size === 0 ? (
        <div className="card p-10 text-center text-sm text-ink-500">
          No upcoming deliveries scheduled.
        </div>
      ) : (
        <div className="space-y-6">
          {[...groups.entries()].map(([key, g]) => (
            <section key={key}>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
                {g.label}
              </h2>
              <div className="card divide-y divide-ink-100">
                {g.orders.map((o) => {
                  const d = o.scheduledDelivery ?? o.requestedDelivery;
                  return (
                    <div
                      key={o.id}
                      className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex w-16 flex-col items-center rounded-md border border-ink-100 bg-sand-50 px-2 py-3 text-center">
                          <div className="text-[10px] font-semibold uppercase text-wb-600">
                            {d.toLocaleDateString("en-GB", { month: "short" })}
                          </div>
                          <div className="text-xl font-semibold text-ink-900">
                            {d.getDate()}
                          </div>
                          <div className="text-[10px] text-ink-500">
                            {d.toLocaleDateString("en-GB", { weekday: "short" })}
                          </div>
                        </div>
                        <div>
                          <Link
                            href={`/orders/${o.id}`}
                            className="text-sm font-medium text-ink-900 hover:text-wb-600"
                          >
                            {o.orderNumber}
                          </Link>
                          <div className="text-xs text-ink-500">
                            {o.items.length}{" "}
                            {o.items.length === 1 ? "line" : "lines"} ·{" "}
                            {formatGBP(o.total)}
                          </div>
                          <div className="mt-1 text-xs text-ink-500">
                            {o.items
                              .slice(0, 2)
                              .map((i) => i.name)
                              .join(", ")}
                            {o.items.length > 2 && ` +${o.items.length - 2} more`}
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function weekKey(d: Date) {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  const day = copy.getDay() || 7;
  copy.setDate(copy.getDate() - day + 1);
  return copy.toISOString().slice(0, 10);
}
function weekLabel(d: Date) {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  const day = copy.getDay() || 7;
  copy.setDate(copy.getDate() - day + 1);
  const end = new Date(copy);
  end.setDate(end.getDate() + 6);
  return `Week of ${copy.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${end.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
}
