-- 003: align schema to spec (Phase-2 ready, no rewrite for GBP/EUR).
-- products: title/description/fabric/care/category/status/seo
ALTER TABLE products ADD COLUMN IF NOT EXISTS title TEXT;
UPDATE products SET title=name WHERE title IS NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS care_instructions TEXT;
UPDATE products SET care_instructions=care WHERE care_instructions IS NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active' CHECK(status IN('draft','active'));
ALTER TABLE products ADD COLUMN IF NOT EXISTS seo_meta JSONB DEFAULT '{}'::jsonb;
CREATE TABLE IF NOT EXISTS categories(id TEXT PRIMARY KEY,label TEXT NOT NULL,parent_id TEXT REFERENCES categories(id));
INSERT INTO categories(id,label) VALUES('women','Women'),('men','Men'),('essentials','Essentials'),('accessories','Accessories') ON CONFLICT(id) DO NOTHING;
-- variants: colour, sku, images[], video
ALTER TABLE product_variants ADD COLUMN IF NOT EXISTS color_name TEXT;
ALTER TABLE product_variants ADD COLUMN IF NOT EXISTS color_hex TEXT;
ALTER TABLE product_variants ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';
ALTER TABLE product_variants ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE product_variants RENAME COLUMN stock TO stock_qty;
-- multi-currency pricing per variant (INR/AED now, GBP/EUR Phase 2 rows only)
CREATE TABLE IF NOT EXISTS variant_prices(
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  currency_code TEXT NOT NULL CHECK(currency_code IN('INR','AED','GBP','EUR')),
  price INTEGER NOT NULL CHECK(price>=0), compare_at_price INTEGER,
  PRIMARY KEY(variant_id,currency_code));
-- users + addresses with spec roles
CREATE TABLE IF NOT EXISTS users(
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'CUSTOMER'
  CHECK(role IN('CUSTOMER','MARKETING_EDITOR','SUPER_ADMIN')), created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS addresses(
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  label TEXT, line TEXT, city TEXT, pin TEXT, country TEXT, is_default BOOLEAN DEFAULT false);
-- orders: guest-capable, gateway/status/tracking
ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal INTEGER;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tax INTEGER DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_gateway TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS fulfillment_status TEXT DEFAULT 'Placed';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stock_reserved BOOLEAN DEFAULT false;
-- cms blocks (hero/announcement/flash sale, scheduled)
CREATE TABLE IF NOT EXISTS cms_blocks(
  section_key TEXT PRIMARY KEY, content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true, starts_at TIMESTAMPTZ, ends_at TIMESTAMPTZ);
-- coupons (spec name; promos table kept for preview compatibility)
CREATE TABLE IF NOT EXISTS coupons(
  code TEXT PRIMARY KEY, type TEXT NOT NULL DEFAULT 'percent' CHECK(type IN('percent','flat')),
  value INTEGER NOT NULL, min_order_inr INTEGER, min_order_aed INTEGER,
  starts_at TIMESTAMPTZ, expiry TIMESTAMPTZ, usage_limit INTEGER, usage_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true);
-- returns
CREATE TABLE IF NOT EXISTS return_requests(
  id TEXT PRIMARY KEY, order_id TEXT REFERENCES orders(id), email TEXT NOT NULL,
  type TEXT CHECK(type IN('return','exchange')), reason TEXT, size TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','approved','rejected')),
  created_at TIMESTAMPTZ DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_variant_prices_currency ON variant_prices(currency_code);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(fulfillment_status);
-- Atomic paid-order stock deduction (call inside the webhook transaction):
--   UPDATE product_variants SET stock_qty=stock_qty-$qty WHERE id=$variant AND stock_qty>=$qty;
--   -- 0 rows updated => oversell, roll back and flag the order.
