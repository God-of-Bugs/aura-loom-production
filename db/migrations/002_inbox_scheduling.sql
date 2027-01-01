-- Milestone: newsletter/contact inbox, banner scheduling, promo expiry/usage
ALTER TABLE banners ADD COLUMN IF NOT EXISTS starts_at timestamptz;
ALTER TABLE banners ADD COLUMN IF NOT EXISTS ends_at timestamptz;
ALTER TABLE promos ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE promos ADD COLUMN IF NOT EXISTS usage_count integer NOT NULL DEFAULT 0;
ALTER TABLE promos ADD COLUMN IF NOT EXISTS max_uses integer;
CREATE TABLE IF NOT EXISTS newsletter_signups(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS contact_messages(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, email text NOT NULL, message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
