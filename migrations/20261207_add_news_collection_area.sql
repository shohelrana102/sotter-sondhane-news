-- Draft migration: add the representative's assigned news collection area.
-- Review this SQL and get owner approval before running it in Supabase.
ALTER TABLE public.registration_requests
  ADD COLUMN IF NOT EXISTS news_collection_area text NOT NULL DEFAULT '';

ALTER TABLE public.portal_reporters
  ADD COLUMN IF NOT EXISTS news_collection_area text NOT NULL DEFAULT '';
