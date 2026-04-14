import { NextResponse } from "next/server";
import { z } from "zod";
import { addToCart, readCart, updateCartLine } from "@/lib/cart";
import { getCurrentCustomer } from "@/lib/auth";

const addSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(500),
});

const updateSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(0).max(500),
});

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  return NextResponse.json({ cart: readCart() });
}

export async function POST(req: Request) {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const cart = addToCart(parsed.data.productId, parsed.data.quantity);
  return NextResponse.json({ cart });
}

export async function PATCH(req: Request) {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const cart = updateCartLine(parsed.data.productId, parsed.data.quantity);
  return NextResponse.json({ cart });
}
