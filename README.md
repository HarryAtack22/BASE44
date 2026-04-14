# Wienerberger Customer Portal

A trade customer portal for Wienerberger UK brick clients. Customers sign in
with their trade account, browse the Wienerberger brick catalogue with their
contract discount automatically applied, place orders, view delivery
schedules, and cancel open orders.

Built as a self-contained Next.js 14 app — one codebase, SQLite database, no
external services required to run locally.

## Features

- **Customer login** — email + password, cookie sessions (iron-session, http-only)
- **Dashboard** — open orders, lifetime spend, credit limit, upcoming deliveries
- **Brick catalogue** — the full seeded Wienerberger range with live filtering,
  search, and the customer's contract discount automatically applied to every
  price
- **Cart & checkout** — add bricks, pick a requested delivery date (3-day min
  lead time), confirm shipping address, place order
- **Order history** — all past and open orders, filterable by status
- **Order detail + cancellation** — full line-item breakdown; cancel while
  status is `PENDING`, `CONFIRMED`, or `SCHEDULED`
- **Delivery schedule** — open orders grouped by week
- **Account** — company details and commercial terms

## Stack

- Next.js 14 (App Router, Server Components) + TypeScript
- Tailwind CSS with Wienerberger brand tokens
- Prisma + SQLite (swap to Postgres for production)
- iron-session for cookie auth, bcryptjs for password hashing
- zod for request validation

## Getting started

Requirements: Node 18+.

```bash
npm install     # runs prisma generate, migrates, and seeds on postinstall
npm run dev
```

Open <http://localhost:3000> and sign in with the demo account:

```
Email:    demo@acmebuilders.co.uk
Password: demo1234
```

The demo account has a 12% contract discount. A second seeded account
(`orders@bridgewater-construction.co.uk` / `demo1234`) has an 8.5% discount.

To reset and re-seed:

```bash
npm run db:reset
npm run db:seed
```

## Brand match

The UI uses Wienerberger's brand tokens — primary brick-red (`#BE1622`),
near-black (`#0A0A0A`), warm sand surfaces, and **Inter** (Google Fonts) as a
freely-licensed substitute for Wienerberger's in-house neo-grotesque sans.

## Brick catalogue

The seed loads real Wienerberger UK product names gathered from public product
listings across Wienerberger UK, Brickhunter, Huws Gray, MKM and others. Ranges
covered:

- **Terca Facing Bricks** — New Montana, Brighton Multi, Forum Charcoal,
  Burgundy, Roman Andreas, Arizona Yellow, Jackson's Common, Ewhurst Medium
  Multi, Berkshire Red, Topaz, Selected Common, Mulberry Red Dragface,
  Swarland Autumn Brown Sandfaced, Kassandra Multi, Denton Peak Mixed,
  Denton Peak Bordeaux, Denton Woodland Mix, Dartmoor Denton Heather,
  Denton Sahara Buff, Warnham Red Multi, Olde English Russet, Olde English
  Buff
- **Staffordshire Engineering Bricks** — Smooth Blue Class A, Smooth Blue
  Class B, Smooth Red Class B, Perforated Blue Class B
- **Penter Clay Pavers** — Cotswold, Autumn Red

### ⚠️ Note on pricing and brand assets

Wienerberger's live product pages and their Corporate Design Manual PDF
both return `403 Forbidden` to automated fetches, so:

- **Prices in the seed are illustrative placeholders.** Wienerberger's actual
  trade list prices are confidential and vary per account. Wire the real
  price list into `prisma/seed.ts` when deploying.
- **Brand colours and typography are an approximate match** based on public
  brand assets (the brick-red logo, near-black text, modern neo-grotesque
  sans). For production, load the licensed corporate typeface and exact hex
  values from Wienerberger's CD manual.
- **No product images are shipped** — the catalogue cards use a decorative
  CSS brick-pattern tile coloured from the product's `colour` attribute.
  Point `imageUrl` in the seed at real product photography for production.

The customer-specific discount logic, order model, and cart flow are fully
functional and production-ready.

## Project layout

```
app/
  (portal)/         # gated routes requiring a logged-in customer
    layout.tsx      # portal shell with nav
    dashboard/      # landing page with KPIs
    products/       # brick catalogue with discounted pricing
    cart/           # cart + checkout
    orders/         # list + detail
    schedule/       # delivery calendar
    account/        # profile + commercial terms
  login/            # public login page
  api/              # route handlers (auth, products, orders, cart)
components/         # shared UI (logo, nav, status badge)
lib/                # db, session, auth, money, cart helpers
prisma/
  schema.prisma     # Customer, Product, Order, OrderItem
  seed.ts           # demo customers + Wienerberger catalogue + seed orders
```

## Security notes

- Passwords are bcrypt-hashed (cost 10).
- Sessions are signed+encrypted via iron-session (http-only cookie).
- Every API route verifies the session and scopes queries to the authenticated
  customer.
- Order prices are always recalculated server-side from the current product
  table — the client cart only contains `{ productId, quantity }` so a
  malicious client cannot forge prices.
- Cancellation is allowed only for a whitelist of statuses and only for orders
  belonging to the authenticated customer.

## Production checklist

Before shipping this to a real Wienerberger production environment:

1. Replace SQLite with Postgres (update `datasource` in `prisma/schema.prisma`)
2. Set a strong `SESSION_PASSWORD` (32+ chars) in the deployment environment
3. Wire the real product/price feed and product imagery
4. Integrate with the upstream ERP (SAP/Microsoft Dynamics) for order creation
   and status webhooks — replace the inline status transitions with webhook
   handlers
5. Add SSO (SAML/OIDC) if Wienerberger clients already have federated accounts
6. Add email notifications (order confirmations, delivery updates)
7. Licence and load the corporate typeface and exact brand hex values from
   Wienerberger's CD manual
```
