-- 2026-12-07: source attribution and copy-review workflow for representative news.
-- Review first. Run manually in Supabase only after explicit owner approval.
ALTER TABLE public.news
  ADD COLUMN IF NOT EXISTS news_country text NOT NULL DEFAULT 'বাংলাদেশ',
  ADD COLUMN IF NOT EXISTS source_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS source_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS copy_review_required boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS copy_review_reason text NOT NULL DEFAULT '';

-- Do not silently discard suspected copied submissions. Keep them pending for admin review.
CREATE OR REPLACE FUNCTION public.reject_duplicate_news()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  new_text text;
  matched_id bigint;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('sotter-sondhane-news-duplicate-check'));
  new_text := lower(trim(regexp_replace(coalesce(NEW.title, '') || ' ' || coalesce(NEW.body, ''), '\s+', ' ', 'g')));

  SELECT n.id INTO matched_id
  FROM public.news n
  WHERE coalesce(n.status, '') <> 'rejected'
    AND lower(trim(regexp_replace(coalesce(n.title, '') || ' ' || coalesce(n.body, ''), '\s+', ' ', 'g'))) = new_text
  ORDER BY n.created_at DESC
  LIMIT 1;

  IF matched_id IS NOT NULL THEN
    NEW.copy_review_required := true;
    NEW.copy_review_reason := 'পোর্টালের পূর্বের সংবাদের সঙ্গে হুবহু মিল পাওয়া গেছে; অ্যাডমিনের বিশেষ যাচাই প্রয়োজন।';
    NEW.status := 'pending';
  END IF;

  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.reject_duplicate_news() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_reject_duplicate_news ON public.news;
CREATE TRIGGER trg_reject_duplicate_news
BEFORE INSERT ON public.news
FOR EACH ROW EXECUTE FUNCTION public.reject_duplicate_news();
