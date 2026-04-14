import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/auth";
import { clearCart, readCart } from "@/lib/cart";
import { applyDiscount, generateOrderNumber, round2 } from "@/lib/money";

const schema = z.object({
  requestedDelivery: z.string().min(1), // ISO date
  shippingAddress: z.string().min(5).max(1000),
  notes: z.string().max(1000).optional(),
});

export async function POST(req: Request) {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const cart = readCart();
  if (cart.lines.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const requested = new Date(parsed.data.requestedDelivery);
  if (isNaN(requested.getTime())) {
    return NextResponse.json(
      { error: "Invalid delivery date" },
      { status: 400 }
    );
  }
  const minLead = new Date();
  minLead.setDate(minLead.getDate() + 3);
  if (requested < minLead) {
    return NextResponse.json(
      { error: "Delivery date must be at least 3 days away" },
      { status: 400 }
    );
  }

  // Fetch the products referenced in the cart — authoritative source of truth.
  const products = await prisma.product.findMany({
    where: { id: { in: cart.lines.map((l) => l.productId) }, active: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  let subtotal = 0;
  let discountTotal = 0;
  const itemCreates: {
    productId: string;
    sku: string;
    name: string;
    quantity: number;
    unitBasePrice: number;
    discountPercent: number;
    unitNetPrice: number;
    lineTotal: number;
  }[] = [];

  for (const line of cart.lines) {
    const p = byId.get(line.productId);
    if (!p) {
      return NextResponse.json(
        { error: `Product no longer available: ${line.productId}` },
        { status: 400 }
      );
    }
    if (line.quantity < 1) continue;
    const unitBase = p.basePrice;
    const unitNet = applyDiscount(unitBase, customer.discountPercent);
    const lineTotal = round2(unitNet * line.quantity);

    subtotal += round2(unitBase * line.quantity);
    discountTotal += round2((unitBase - unitNet) * line.quantity);
    itemCreates.push({
      productId: p.id,
      sku: p.sku,
      name: p.name,
      quantity: line.quantity,
      unitBasePrice: unitBase,
      discountPercent: customer.discountPercent,
      unitNetPrice: unitNet,
      lineTotal,
    });
  }

  if (itemCreates.length === 0) {
    return NextResponse.json(
      { error: "Cart has no valid items" },
      { status: 400 }
    );
  }

  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      customerId: customer.id,
      status: "PENDING",
      orderDate: new Date(),
      requestedDelivery: requested,
      shippingAddress: parsed.data.shippingAddress,
      notes: parsed.data.notes,
      subtotal: round2(subtotal),
      discountTotal: round2(discountTotal),
      total: round2(subtotal - discountTotal),
      items: { create: itemCreates },
    },
  });

  clearCart();

  return NextResponse.json({ ok: true, orderId: order.id, orderNumber: order.orderNumber });
}
