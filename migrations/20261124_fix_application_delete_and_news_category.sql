-- Supabase SQL Editor এ এই migration চালান
GRANT UPDATE, DELETE ON TABLE public.registration_requests TO service_role;
ALTER TABLE public.news ADD COLUMN IF NOT EXISTS category text;
