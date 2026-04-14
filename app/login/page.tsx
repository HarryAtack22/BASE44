import LoginForm from "./LoginForm";
import Logo from "@/components/Logo";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth";

export default async function LoginPage() {
  const customer = await getCurrentCustomer();
  if (customer) redirect("/dashboard");

  return (
    <main className="flex min-h-screen bg-sand-50">
      {/* Brand panel */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-wb-500 p-12 text-white lg:flex">
        <Logo className="[&_span]:!text-white" />
        <div className="relative z-10">
          <h1 className="max-w-md text-4xl font-semibold leading-tight">
            Your trade account, all in one place.
          </h1>
          <p className="mt-4 max-w-md text-wb-50/90">
            Place orders, track deliveries, manage schedules and see your
            contracted brick pricing — the Wienerberger way.
          </p>
        </div>
        <div className="relative z-10 text-xs text-wb-50/80">
          © {new Date().getFullYear()} Wienerberger Ltd. All rights reserved.
        </div>

        {/* Decorative brick pattern */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-10"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <defs>
            <pattern
              id="bricks"
              x="0"
              y="0"
              width="80"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <rect width="38" height="18" x="0" y="0" fill="white" />
              <rect width="38" height="18" x="42" y="0" fill="white" />
              <rect width="38" height="18" x="-20" y="22" fill="white" />
              <rect width="38" height="18" x="22" y="22" fill="white" />
              <rect width="38" height="18" x="64" y="22" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#bricks)" />
        </svg>
      </aside>

      {/* Form panel */}
      <section className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <Logo />
          </div>
          <h2 className="text-2xl font-semibold text-ink-900">
            Sign in to your account
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Use your Wienerberger trade account credentials.
          </p>

          <LoginForm />

          <div className="mt-8 rounded-md border border-ink-100 bg-sand-50 p-4 text-xs text-ink-600">
            <div className="font-medium text-ink-800">Demo account</div>
            <div className="mt-1">
              <span className="font-medium">Email:</span> demo@acmebuilders.co.uk
            </div>
            <div>
              <span className="font-medium">Password:</span> demo1234
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
