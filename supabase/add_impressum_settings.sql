-- Run this in your Supabase SQL Editor to add the new impressum & kontakt settings
-- The table already exists, this only inserts the new keys

INSERT INTO club_settings (key, value) VALUES
  ('impressum_ort_abweichend', 'false'),
  ('impressum_kontakt_abweichend', 'false'),
  ('impressum_kontakt_name', ''),
  ('impressum_kontakt_email', ''),
  ('impressum_kontakt_mobil', '')
ON CONFLICT (key) DO NOTHING;
