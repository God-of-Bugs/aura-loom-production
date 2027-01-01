# AURA & LOOM — Spec Compliance (2026-12-17)

Mayank's personal showcase store. Status per spec item: **Done** / **Partial** / **Needs keys or assets**.

## 1. Design system
- Palette tokens exact: `#FAF9F6` bg, `#F2EFE9` surface, `#1A1A1A` text/buttons, `#6B6862` muted, `#5C6352` olive, `#B85D43` terracotta, `#E5E2DC` 1px borders — **Done** (`src/app/globals.css` `:root`).
- Typography: Cormorant Garamond headings (tight tracking), Inter body/prices/buttons, buttons+nav uppercase 0.08em — **Done** via `next/font` (latin subset, swap, preload). Home First Load JS 118 kB (was 117 kB; fonts are separate woff2 files, preloaded).
- Layout: desktop max 1440px, 48px side padding, 24px gutter; mobile 16px margin, 12px gutter — **Done**.
- Product images strictly 3:4 — **Done** (cards, PDP, category, split).
- Radius 0–2px sharp corners — **Done** (circular wishlist/WhatsApp/badge/hotspot/swatch are deliberate icon shapes).
- Figma file — **Partial**: Figma cannot be produced in this environment; this document + CSS tokens are the design-system source. Screens to sign off: Homepage, PLP, PDP, Cart, Checkout (screenshots in `screenshots/`).

## 2. Pages
- Homepage: announcement bar with IN ₹ | AE AED switcher, sticky header + hover mega-menu, hero (photo; 6s video **needs asset**), 4-card category grid, New Arrivals carousel with hover 2nd angle, sustainability split (Our Craft + Hairline figure), Shop the Look with clickable hotspots, trust strip, mega footer — **Done** except hero video.
- PLP: 4-col desktop / 2-col mobile, sticky left filter sidebar (desktop) / Filter & Sort drawer (mobile): category, size XS–XXL, colour, fabric, price slider, sort Newest/Price; quick-add size → cart drawer — **Done**. Colour filter is a select + clear chip, not swatch dots (**Partial**, cosmetic).
- PDP: gallery with tap-to-zoom + thumbs (5–6 real angles + model video **need photoshoot assets**; 3 views wired), sticky info, tax-inclusive price, swatch, size pills, "Only N left", size-guide modal cm/inch + model note, accordions (Description, Fabric & Care, Shipping & 15-Day Returns), Complete the Look + You May Also Like — **Done** except extra angles/video.
- Cart drawer: no reload, free-shipping progress ("Add ₹X more…"), qty +/−, remove, promo preview, checkout CTA — **Done**.
- Checkout: guest default, save-details (device), country routing IN→Razorpay UPI/Cards/Netbanking/COD, AE→Stripe Cards/Apple Pay, demo-labelled, no card fields — **Done** (live keys pending).
- Account: order history (device), live tracking timeline, one-click return/exchange form (stored, admin-visible), saved addresses (device), wishlist — **Done** in preview; full accounts **need production DB**.
- Store locator: map embed + directions links + timings (addresses/phones placeholders) — **Partial**, real store details needed.
- Corporate: About, Sustainability Report, Careers, Contact (WhatsApp + form), Privacy, Terms, FAQ, Delivery & Returns — **Done** (legal text finalised before public launch).

## 3. Technical architecture
- Next.js App Router + TypeScript — **Done**. Tailwind not adopted: token CSS already implements the system; adding Tailwind would bloat/rewrite without benefit (documented decision).
- ISR (`revalidate=60`) on home, category, product pages — **Done** (build output shows 1m revalidate).
- Node.js API routes (Next server) — **Done**; separate Express/Fastify service not needed at this scale. Prisma not adopted; `pg` + SQL migrations keep the schema explicit (**Partial** vs spec wording, same capability).
- PostgreSQL schema Phase-2 ready — **Done** (`db/migrations/003_spec_alignment.sql`); live Postgres **not tested** (no DATABASE_URL here), preview JSON fallback runs the store.
- Media: `next/image` WebP q90, lazy below fold, hero priority — **Done** locally; Cloudinary/S3+CloudFront **needs account** at deploy.
- Hosting Vercel + Railway/Render/AWS + Cloudflare DNS/SSL/geo — **Needs deploy approval + accounts**. Geo code already reads `CF-IPCountry`.

## 4. Database schema
Migration 003 adds: `products` (title, care_instructions, status draft/active, seo_meta), `categories`, `product_variants` (color_name/hex, sku, stock_qty, images[], video_url), `variant_prices` (INR/AED/GBP/EUR), `orders`/`order_items` (guest user_id nullable, currency, subtotal/discount/shipping/tax/total, payment_gateway/status, fulfillment_status, tracking_id), `cms_blocks`, `coupons` (type percent/flat, min_order_inr/aed, expiry, usage_limit), `users`/`addresses` (CUSTOMER/MARKETING_EDITOR/SUPER_ADMIN), `return_requests` — **Done** as schema; runtime still preview store until DATABASE_URL.

## 5. Admin CMS
- CSV bulk importer + sample CSV + validation report — **Done** (tested: 1 imported, bad row reported).
- Campaign builder: announcement, hero headline/sub/CTA, flash-sale strip, live preview — **Done** (hero image/video swap **needs asset upload**).
- Flash sale & coupon manager with scheduled start/end — **Done**.
- Orders: filter/detail, invoice print/PDF view, shipping label stub, returns approve/reject — **Done** (live carrier label **needs Shiprocket/DHL keys**).
- Low-stock alerts stock < 5 — **Done**.

## 6. Payments, currency, shipping
- Geo: `CF-IPCountry` (fallback Vercel header) → IN=INR, AE=AED, else AED; manual switcher cookie (180 days) — **Done** (middleware tested with header).
- Checkout routing IN Razorpay + Shiprocket/BlueDart, AE Stripe + DHL/Aramex — **Done** as routing/labels; live integrations **need merchant keys**.
- PCI-safe: no card data on server; Razorpay/Stripe webhook endpoints verify signatures (HMAC, timing-safe), reject unsigned (tested 401), mark PAID idempotently, restock on failure; stock reserved atomically at order creation with oversell guard — **Done** in preview store; Postgres transaction pattern documented in migration 003.

## 7. Security, performance, analytics
- HTTPS/HSTS + security headers, scrypt password hashing (argon2/bcrypt equivalent class), signed HttpOnly session cookie, RBAC (SUPER_ADMIN / MARKETING_EDITOR / viewer, server-enforced 403s), rate limiting (login/order/track/returns/promo), daily DB backups — **Done** except backups **need managed Postgres**.
- Performance: hero priority + fetchPriority, font preload/swap, image optimisation, ISR; home First Load JS 118 kB. LCP < 2.5s target — **Partial**: localhost load test only (below); real LCP needs deployed URL + real device.
- Load test: `scripts/load-test.k6.js` (staged to 200 VUs, p95<800ms threshold) + local equivalent run 2026-12-17 (3s/path, concurrency 20, localhost): home 159 req/s p95 190ms, shop 348 req/s p95 119ms, PDP 348 req/s p95 102ms, category 345 req/s p95 106ms, 0 errors.
- SEO/analytics: sitemap, robots, Product JSON-LD, canonical/OG; GA4 + Meta Pixel loaders and ViewContent/AddToCart/InitiateCheckout/Purchase events env-gated (`NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`) — **Done**, IDs needed to activate.
- Hallmark sloplint on source CSS: 2 FAIL, both the spec's own uppercase 0.08em button/nav tracking (gate 67) — kept deliberately because Mayank's spec mandates it; 90 REFLEX (off-4px spacing, pre-existing class), 5 WARN.

## 8. Roadmap status
Week 1 design system done in code (Figma pending), Week 2 backend/CMS core done in preview, Week 3 storefront done, Week 4 payments/shipping/catalogue code done (keys + 350–400 SKU sheet pending), Week 5 QA/load test local done (deploy, DNS, training, handover pending Mayank's approval).

## Needs keys or assets (nothing here is faked)
Razorpay + webhook secret, Stripe + webhook secret, Shiprocket/DHL accounts, DATABASE_URL (managed Postgres), GA4/Meta IDs, domain + Cloudflare, hero/model videos, 5–6 angle product photos, real store addresses/phones, 350–400 SKU product sheet, GSTIN/legal entity for invoices.
