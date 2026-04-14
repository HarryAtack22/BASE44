import Link from "next/link";
import { requireCustomer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatGBP } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";

export default async function DashboardPage() {
  const customer = await requireCustomer();

  const [orders, upcoming, productCount, spend] = await Promise.all([
    prisma.order.findMany({
      where: { customerId: customer.id },
      orderBy: { orderDate: "desc" },
      take: 5,
    }),
    prisma.order.findMany({
      where: {
        customerId: customer.id,
        status: { in: ["CONFIRMED", "SCHEDULED", "IN_TRANSIT"] },
      },
      orderBy: { requestedDelivery: "asc" },
      take: 5,
    }),
    prisma.product.count({ where: { active: true } }),
    prisma.order.aggregate({
      where: {
        customerId: customer.id,
        status: { not: "CANCELLED" },
      },
      _sum: { total: true },
      _count: true,
    }),
  ]);

  const openCount = await prisma.order.count({
    where: {
      customerId: customer.id,
      status: { in: ["PENDING", "CONFIRMED", "SCHEDULED", "IN_TRANSIT"] },
    },
  });

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold text-ink-900">
          Welcome back, {customer.contactName.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          {customer.companyName} · Account {customer.accountNumber} ·{" "}
          <span className="font-medium text-wb-600">
            {customer.discountPercent}% contract discount applied
          </span>
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Open orders" value={String(openCount)} />
        <KpiCard
          label="Lifetime spend"
          value={formatGBP(spend._sum.total ?? 0)}
        />
        <KpiCard
          label="Credit limit"
          value={formatGBP(customer.creditLimit)}
        />
        <KpiCard
          label="Products available"
          value={String(productCount)}
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-900">
              Upcoming deliveries
            </h2>
            <Link
              href="/schedule"
              className="text-xs font-medium text-wb-600 hover:underline"
            >
              View full schedule →
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState text="No upcoming deliveries." />
          ) : (
            <ul className="mt-4 divide-y divide-ink-100">
              {upcoming.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-sm font-medium text-ink-900">
                      {o.orderNumber}
                    </div>
                    <div className="text-xs text-ink-500">
                      {(o.scheduledDelivery ?? o.requestedDelivery).toLocaleDateString(
                        "en-GB",
                        { weekday: "short", day: "numeric", month: "short", year: "numeric" }
                      )}
                    </div>
                  </div>
                  <StatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-900">
              Recent orders
            </h2>
            <Link
              href="/orders"
              className="text-xs font-medium text-wb-600 hover:underline"
            >
              View all orders →
            </Link>
          </div>
          {orders.length === 0 ? (
            <EmptyState text="No orders yet. Browse the catalogue to place one." />
          ) : (
            <ul className="mt-4 divide-y divide-ink-100">
              {orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-3">
                  <div>
                    <Link
                      href={`/orders/${o.id}`}
                      className="text-sm font-medium text-ink-900 hover:text-wb-600"
                    >
                      {o.orderNumber}
                    </Link>
                    <div className="text-xs text-ink-500">
                      {o.orderDate.toLocaleDateString("en-GB")} ·{" "}
                      {formatGBP(o.total)}
                    </div>
                  </div>
                  <StatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="card flex flex-col items-start justify-between gap-4 bg-wb-500 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <div className="text-lg font-semibold">Need more bricks?</div>
          <div className="text-sm text-wb-50/90">
            Browse the full Wienerberger range with your contract pricing
            applied.
          </div>
        </div>
        <Link
          href="/products"
          className="rounded-md bg-white px-4 py-2 text-sm font-medium text-wb-700 hover:bg-wb-50"
        >
          Browse catalogue
        </Link>
      </section>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-5">
      <div className="text-xs font-medium uppercase tracking-wide text-ink-500">
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-ink-900">{value}</div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="mt-6 rounded-md border border-dashed border-ink-200 p-4 text-center text-sm text-ink-500">
      {text}
    </div>
  );
}
