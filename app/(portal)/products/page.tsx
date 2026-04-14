import { requireCustomer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { applyDiscount } from "@/lib/money";
import ProductsView from "./ProductsView";

export default async function ProductsPage() {
  const customer = await requireCustomer();

  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  const withPrices = products.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    description: p.description,
    category: p.category,
    colour: p.colour,
    texture: p.texture,
    packSize: p.packSize,
    basePrice: p.basePrice,
    netPrice: applyDiscount(p.basePrice, customer.discountPercent),
    stockQty: p.stockQty,
    leadTimeDays: p.leadTimeDays,
  }));

  return (
    <ProductsView
      products={withPrices}
      discountPercent={customer.discountPercent}
    />
  );
}
