-- HalKiraya (हल किराया) — Supabase schema
-- Run against your Supabase project SQL editor.
-- RLS policies are permissive for demo; tighten per production needs.

-- Bucket for images (machine-photos, produce-photos, receipt-photos, ad-banners).
-- Storage buckets are created via Supabase dashboard or via REST; SQL below only covers tables.

CREATE TABLE IF NOT EXISTS machines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL,
  edit_pin text NOT NULL,
  tool_type text NOT NULL,
  rate numeric NOT NULL,
  unit text NOT NULL CHECK (unit IN ('घंटा', 'बीघा')),
  photo_url text NOT NULL,
  phone text NOT NULL,
  village text NOT NULL,
  lat double precision,
  lng double precision,
  is_available boolean NOT NULL DEFAULT true,
  reports int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS produce_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL,
  edit_pin text NOT NULL,
  crop_name text NOT NULL,
  quantity numeric NOT NULL,
  unit text NOT NULL CHECK (unit IN ('क्विंटल', 'बोरा', 'किलो')),
  expected_price numeric NOT NULL,
  photo_url text NOT NULL,
  phone text NOT NULL,
  village text NOT NULL,
  lat double precision,
  lng double precision,
  is_available boolean NOT NULL DEFAULT true,
  reports int NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '15 days'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS khata_backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text UNIQUE NOT NULL,
  pin_hash text NOT NULL,
  backup_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  image_url text NOT NULL,
  whatsapp_phone text NOT NULL,
  prefill_text text NOT NULL DEFAULT '',
  district text,
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date NOT NULL DEFAULT CURRENT_DATE + interval '30 days',
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  clicks int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_machines_device ON machines(device_id);
CREATE INDEX IF NOT EXISTS idx_machines_available ON machines(is_available);
CREATE INDEX IF NOT EXISTS idx_machines_lat_lng ON machines(lat, lng);
CREATE INDEX IF NOT EXISTS idx_produce_device ON produce_listings(device_id);
CREATE INDEX IF NOT EXISTS idx_produce_available ON produce_listings(is_available);
CREATE INDEX IF NOT EXISTS idx_ads_active ON ads(is_active, start_date, end_date);

-- RPC: non-blocking ad click tracking
CREATE OR REPLACE FUNCTION increment_ad_clicks(ad_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE ads SET clicks = clicks + 1 WHERE id = ad_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_ad_clicks(uuid) TO anon, authenticated;

-- Storage bucket policies (machine-photos, produce-photos, receipt-photos, ad-banners)
-- Create these buckets in the Supabase Dashboard and enable public access as needed.
