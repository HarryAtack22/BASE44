import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { clearCart } from "@/lib/cart";

export async function POST() {
  const session = await getSession();
  session.destroy();
  clearCart();
  return NextResponse.json({ ok: true });
}
