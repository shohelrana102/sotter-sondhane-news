-- Facebook Page auto-publication tracking and atomic claim.
-- Apply only to an isolated TEST Supabase project until explicitly approved.

CREATE TABLE IF NOT EXISTS public.facebook_news_publications (
  news_id bigint PRIMARY KEY REFERENCES public.news(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('publishing', 'published', 'failed')),
  facebook_post_id text NOT NULL DEFAULT '',
  attempts integer NOT NULL DEFAULT 1 CHECK (attempts > 0),
  last_error text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

ALTER TABLE public.facebook_news_publications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.facebook_news_publications FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.facebook_news_publications TO service_role;

CREATE OR REPLACE FUNCTION public.claim_facebook_news_publication(p_news_id bigint)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  claimed_id bigint;
BEGIN
  INSERT INTO public.facebook_news_publications(news_id, status, attempts)
  VALUES (p_news_id, 'publishing', 1)
  ON CONFLICT (news_id) DO UPDATE
    SET status = 'publishing',
        attempts = public.facebook_news_publications.attempts + 1,
        last_error = '',
        updated_at = now()
    WHERE public.facebook_news_publications.status = 'failed'
  RETURNING news_id INTO claimed_id;
  RETURN claimed_id IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_facebook_news_publication(bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_facebook_news_publication(bigint) TO service_role;
