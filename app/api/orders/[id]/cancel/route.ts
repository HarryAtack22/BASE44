import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/auth";

const schema = z.object({
  reason: z.string().max(500).optional(),
});

const CANCELLABLE_STATUSES = ["PENDING", "CONFIRMED", "SCHEDULED"] as const;

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
  });
  if (!order || order.customerId !== customer.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!CANCELLABLE_STATUSES.includes(order.status as (typeof CANCELLABLE_STATUSES)[number])) {
    // status is not cancellable
    return NextResponse.json(
      {
        error: `Orders in status ${order.status} cannot be cancelled. Please contact customer services.`,
      },
      { status: 409 }
    );
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancelReason: parsed.data.reason ?? "Cancelled by customer",
    },
  });

  return NextResponse.json({ ok: true, order: updated });
}
