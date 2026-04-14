import { requireCustomer } from "@/lib/auth";
import PortalNav from "@/components/PortalNav";
import { readCart, cartCount } from "@/lib/cart";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const customer = await requireCustomer();
  const cart = readCart();

  return (
    <div className="min-h-screen bg-sand-50">
      <PortalNav
        customer={{
          companyName: customer.companyName,
          contactName: customer.contactName,
          accountNumber: customer.accountNumber,
          discountPercent: customer.discountPercent,
        }}
        cartCount={cartCount(cart)}
      />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-ink-100 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-ink-500 sm:flex-row sm:px-6 lg:px-8">
          <div>
            © {new Date().getFullYear()} Wienerberger Ltd. All rights reserved.
          </div>
          <div>
            Need help? Call trade services on 0161 491 8200
          </div>
        </div>
      </footer>
    </div>
  );
}
