"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "./Logo";

const tabs = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/products", label: "Brick catalogue" },
  { href: "/orders", label: "Orders" },
  { href: "/schedule", label: "Delivery schedule" },
  { href: "/cart", label: "Cart" },
  { href: "/account", label: "Account" },
];

type Props = {
  customer: {
    companyName: string;
    contactName: string;
    accountNumber: string;
    discountPercent: number;
  };
  cartCount: number;
};

export default function PortalNav({ customer, cartCount }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-ink-100 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/dashboard" className="shrink-0">
          <Logo />
        </Link>
        <div className="hidden items-center gap-3 text-right lg:flex">
          <div>
            <div className="text-sm font-medium text-ink-900">
              {customer.companyName}
            </div>
            <div className="text-xs text-ink-500">
              Acct {customer.accountNumber} · {customer.discountPercent}% contract discount
            </div>
          </div>
          <button
            onClick={signOut}
            className="btn-outline text-xs"
            title="Sign out"
          >
            Sign out
          </button>
        </div>
      </div>
      <nav className="border-t border-ink-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-2 sm:px-4 lg:px-6">
          {tabs.map((tab) => {
            const active =
              pathname === tab.href ||
              (tab.href !== "/dashboard" && pathname.startsWith(tab.href));
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`relative whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "text-wb-600"
                    : "text-ink-600 hover:text-ink-900"
                }`}
              >
                {tab.label}
                {tab.href === "/cart" && cartCount > 0 && (
                  <span className="ml-2 inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-wb-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {cartCount}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-wb-500" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
