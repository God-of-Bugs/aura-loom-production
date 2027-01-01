# AURA & LOOM — Mayank's personal showcase store

Phase 1 (India + UAE) production-grade foundation: Next.js App Router + TypeScript, Node.js API routes, PostgreSQL schema, custom Admin CMS. Built and kept locally; not deployed publicly without Mayank's approval.

## Run locally (preview, no database needed)

    npm install
    cp .env.example .env.local   # set ADMIN_PASSWORD_HASH + SESSION_SECRET
    node scripts/hash-password.mjs 'choose-a-password'   # paste output into .env.local
    npm run dev                  # http://localhost:3000 · admin at /admin

Preview mode: without `DATABASE_URL` the storefront serves the 24-product seed catalogue (`src/lib/products.ts`) and admin/orders persist to `.local-data/store.json` (gitignored). Preview only.

## Production database

Set `DATABASE_URL` (PostgreSQL), then `npm run db:migrate` and `npm run seed`. Schema: `db/migrations/001_init.sql` (products, variants/inventory, orders, customers, admin users with roles, banners, promos). A 350–400 SKU catalogue imports from a product sheet through the seed script.

## Payments & shipping (honest status)

Checkout is clearly labelled demo mode until merchant keys exist. Live flow: Razorpay hosted checkout (UPI/cards/netbanking) + COD; no card data ever touches this server; order totals and stock are verified server-side. Shiprocket hooks in at order status change. GBP/EUR + Stripe/PayPal are Phase 2; currency architecture already supports them (`src/lib/products.ts`).

## Security

Hashed admin passwords (scrypt), signed httpOnly session cookie, role-ready admin schema, rate-limited login/promo/order/track endpoints, redacted order tracking (email + order number), payment/admin data never exposed to customers, secrets only in env vars.

## Deployment (when Mayank approves)

Any Node host + managed PostgreSQL + CDN for images. Set env vars from `.env.example`, run migrations, HTTPS, daily DB backups, uptime monitoring. Load-test before any sale campaign; scale hosting up for campaign windows.

## Ownership

Clean Git repo, standard stack (React/Next.js + Node + PostgreSQL), no proprietary builders. Transfer = repo + database export + env var list + this README.

## Design tools

See `DESIGN-NOTES.md` (Hallmark, Unslop credit, Hairline, Astryx skipped with reason, 21st search-only).

## Complete-store milestone (2026-12-17)
- Catalogue expanded to 64 products (Women/Men/Essentials/Accessories) with badges; category pages (`/category/women` etc.), search results (`/search?q=`), PLP load-more, recently viewed, wishlist page.
- Customer: order confirmation page, tracking timeline, FAQ + Delivery & Returns pages, newsletter signup and contact form (stored, visible in Admin Inbox). Reviews section starts honestly empty.
- Admin: add/edit product form, banner scheduling (start/end), promo expiry + max uses + usage count, order detail view, inbox (messages + newsletter), low-stock alerts, sales-by-day from real orders, optional read-only viewer login (`VIEWER_EMAIL`/`VIEWER_PASSWORD_HASH`).
- SEO: sitemap.xml, robots.txt, product JSON-LD, canonical + OG/Twitter tags (`NEXT_PUBLIC_SITE_URL`).
- Robustness/a11y: form validation, empty states, branded 404, error boundary, skip link, focus states, Esc closes menu/drawer, aria labels/pressed states.
- DB: `db/migrations/002_inbox_scheduling.sql`. Load test: `node scripts/load-test.mjs http://localhost:3000 5 20` (localhost numbers only).
- Still demo: payments (no Razorpay keys), no live Postgres tested, store addresses/phones are placeholders.

## Spec alignment (2026-12-17)
See `SPEC-COMPLIANCE.md` for the item-by-item map. Highlights: exact design tokens + Cormorant Garamond/Inter via next/font, 3:4 product images, sharp corners, announcement IN/AE switcher + CF-IPCountry geo cookie, 4-card categories, Shop-the-Look hotspots, trust strip, PDP zoom, sticky PLP filters, account returns/addresses/history, CSV importer with sample (`public/sample-products.csv`), campaign builder, returns approve/reject, invoice/label print views, Razorpay/Stripe webhook signature verification, RBAC (SUPER_ADMIN/MARKETING_EDITOR/viewer), security headers, GA4/Meta funnel events (env-gated), ISR 60s, migration `003_spec_alignment.sql`, k6 script `scripts/load-test.k6.js`.
