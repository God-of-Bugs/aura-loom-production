-- AURA & LOOM Phase 1 schema (PostgreSQL). Personal project by Mayank Kumar.
CREATE TABLE IF NOT EXISTS admin_users(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'owner' CHECK(role IN('owner','marketing','dispatch','finance')),created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY,slug TEXT UNIQUE NOT NULL,name TEXT NOT NULL,category TEXT NOT NULL,subcategory TEXT,price_inr INTEGER NOT NULL CHECK(price_inr>=0),colour TEXT,fabric TEXT,description TEXT,care TEXT,image TEXT,is_new BOOLEAN DEFAULT false,active BOOLEAN DEFAULT true,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS product_variants(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),product_id TEXT REFERENCES products(id) ON DELETE CASCADE,size TEXT NOT NULL,sku TEXT UNIQUE,stock INTEGER NOT NULL DEFAULT 0 CHECK(stock>=0),UNIQUE(product_id,size));
CREATE TABLE IF NOT EXISTS customers(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),email TEXT UNIQUE NOT NULL,name TEXT,phone TEXT,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,customer_id UUID REFERENCES customers(id),email TEXT NOT NULL,total_inr INTEGER NOT NULL,shipping_inr INTEGER DEFAULT 0,discount_inr INTEGER DEFAULT 0,currency TEXT DEFAULT 'INR',payment_method TEXT,payment_status TEXT DEFAULT 'pending',status TEXT DEFAULT 'Placed',shipping_city TEXT,shipping_country TEXT,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS order_items(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),order_id TEXT REFERENCES orders(id) ON DELETE CASCADE,product_id TEXT,name TEXT,size TEXT,qty INTEGER,price_inr INTEGER);
CREATE TABLE IF NOT EXISTS banners(id TEXT PRIMARY KEY,title TEXT,text TEXT,active BOOLEAN DEFAULT true,sort INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS promos(code TEXT PRIMARY KEY,percent INTEGER CHECK(percent BETWEEN 1 AND 90),active BOOLEAN DEFAULT true);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category) WHERE active;
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
