import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth";

export default async function Home() {
  const customer = await getCurrentCustomer();
  if (customer) redirect("/dashboard");
  redirect("/login");
}
