import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth";

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const { passwordHash: _ph, ...safe } = customer;
  return NextResponse.json({ authenticated: true, customer: safe });
}
