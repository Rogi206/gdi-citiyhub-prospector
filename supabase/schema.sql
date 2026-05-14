-- GDI CityHub Prospector — Supabase Schema
-- Ejecutar en el SQL Editor de Supabase

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,

  -- Google Places
  place_id TEXT,
  name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  category TEXT,
  rating DECIMAL(2,1),
  review_count INT,
  website_url TEXT,
  maps_url TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),

  -- Digital audit
  has_website BOOLEAN,
  is_responsive BOOLEAN,
  has_ssl BOOLEAN,
  page_speed_score INT,
  has_meta_pixel BOOLEAN,
  has_gtm BOOLEAN,
  has_instagram BOOLEAN,
  has_facebook BOOLEAN,
  has_tiktok BOOLEAN,
  gbp_optimized BOOLEAN,
  gbp_has_photos BOOLEAN,
  gbp_recent_reviews BOOLEAN,

  -- AI analysis
  weaknesses TEXT[],
  sales_hook TEXT,
  opportunity_score INT,

  -- Meta
  status TEXT DEFAULT 'new' CHECK (status IN ('new','contacted','qualified','closed','discarded')),
  notes TEXT,
  audit_completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast filtering
CREATE INDEX IF NOT EXISTS leads_user_id_idx ON leads(user_id);
CREATE INDEX IF NOT EXISTS leads_status_idx ON leads(status);
CREATE INDEX IF NOT EXISTS leads_opportunity_score_idx ON leads(opportunity_score DESC);
CREATE UNIQUE INDEX IF NOT EXISTS leads_place_id_user_idx ON leads(place_id, user_id);

-- Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own leads" ON leads
  FOR ALL USING (auth.uid() = user_id);
