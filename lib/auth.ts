import { redirect } from "next/navigation";
import { prisma } from "./db";
import { getSession } from "./session";

/**
 * Load the signed-in customer or return null.
 */
export async function getCurrentCustomer() {
  const session = await getSession();
  if (!session.customerId) return null;
  const customer = await prisma.customer.findUnique({
    where: { id: session.customerId },
  });
  return customer;
}

/**
 * Load the signed-in customer or redirect to /login.
 * For use in server components and layouts that should be gated.
 */
export async function requireCustomer() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/login");
  return customer;
}
