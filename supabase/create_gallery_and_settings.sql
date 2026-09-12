-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)
-- AFTER running create_posts_table.sql

-- Gallery images metadata
CREATE TABLE IF NOT EXISTS gallery_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  filename TEXT UNIQUE NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  storage_path TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read gallery"
  ON gallery_images FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage gallery"
  ON gallery_images FOR ALL
  USING (auth.role() = 'authenticated');

-- Club settings (Vereinsstammdaten, Spielstätte, etc.)
CREATE TABLE IF NOT EXISTS club_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE club_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read club settings"
  ON club_settings FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage club settings"
  ON club_settings FOR ALL
  USING (auth.role() = 'authenticated');

-- Seed default club settings
INSERT INTO club_settings (key, value) VALUES
  ('vereinsabend_ort', 'Bundesschulzentrum Geringergasse 2, 1110 Wien'),
  ('vereinsabend_tag', 'Dienstag ab 17:00'),
  ('impressum_name', '1. Simmeringer Schachklub'),
  ('impressum_adresse', 'Grillgasse 14A'),
  ('impressum_plz_ort', '1110 Wien'),
  ('impressum_land', 'Österreich'),
  ('impressum_email', 'glattesmail@gmail.com'),
  ('impressum_ort_abweichend', 'false'),
  ('impressum_kontakt_abweichend', 'false'),
  ('kontakt_name', ''),
  ('kontakt_email', ''),
  ('kontakt_mobil', ''),
  ('impressum_kontakt_name', ''),
  ('impressum_kontakt_email', ''),
  ('impressum_kontakt_mobil', '')
ON CONFLICT (key) DO NOTHING;

-- Storage bucket for gallery images
INSERT INTO storage.buckets (id, name, public)
VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO NOTHING;

-- Storage bucket for blog cover images
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-covers', 'blog-covers', true)
ON CONFLICT (id) DO NOTHING;

-- Storage bucket for blog author images
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-authors', 'blog-authors', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: public read for all buckets
CREATE POLICY "Public read access for gallery"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'gallery');

CREATE POLICY "Public read access for blog-covers"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'blog-covers');

CREATE POLICY "Public read access for blog-authors"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'blog-authors');

-- Storage policies: authenticated upload for all buckets
CREATE POLICY "Authenticated upload for gallery"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'gallery' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated upload for blog-covers"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'blog-covers' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated upload for blog-authors"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'blog-authors' AND auth.role() = 'authenticated');

-- Storage policies: authenticated delete for all buckets
CREATE POLICY "Authenticated delete for gallery"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'gallery' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete for blog-covers"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'blog-covers' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete for blog-authors"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'blog-authors' AND auth.role() = 'authenticated');
