import { requireCustomer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readCart } from "@/lib/cart";
import { applyDiscount } from "@/lib/money";
import CartView from "./CartView";

export default async function CartPage() {
  const customer = await requireCustomer();
  const cart = readCart();

  const products =
    cart.lines.length === 0
      ? []
      : await prisma.product.findMany({
          where: { id: { in: cart.lines.map((l) => l.productId) } },
        });
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines = cart.lines
    .map((l) => {
      const p = byId.get(l.productId);
      if (!p) return null;
      const unitNet = applyDiscount(p.basePrice, customer.discountPercent);
      return {
        productId: p.id,
        sku: p.sku,
        name: p.name,
        colour: p.colour,
        packSize: p.packSize,
        quantity: l.quantity,
        unitBasePrice: p.basePrice,
        unitNetPrice: unitNet,
        lineTotal: unitNet * l.quantity,
      };
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);

  const subtotal = lines.reduce((n, l) => n + l.unitBasePrice * l.quantity, 0);
  const total = lines.reduce((n, l) => n + l.lineTotal, 0);
  const discount = subtotal - total;

  const defaultShipping = `${customer.companyName}\n${customer.addressLine1}\n${
    customer.addressLine2 ?? ""
  }\n${customer.city} ${customer.postcode}\n${customer.country}`
    .split("\n")
    .filter((l) => l.trim().length > 0)
    .join("\n");

  return (
    <CartView
      lines={lines}
      subtotal={subtotal}
      discount={discount}
      total={total}
      discountPercent={customer.discountPercent}
      defaultShipping={defaultShipping}
    />
  );
}
