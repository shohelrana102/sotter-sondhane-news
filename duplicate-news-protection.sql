-- Exact duplicates and likely copied submissions are held in pending admin review.
-- Requires news.copy_review_required and news.copy_review_reason columns.
-- Run manually in Supabase SQL Editor only after reviewing the migration.
create or replace function public.reject_duplicate_news()
returns trigger
language plpgsql
SECURITY INVOKER
SET search_path = ''
as $$
declare
  new_text text;
  duplicate_found boolean;
begin
  -- Serialize inserts so two simultaneous submissions cannot pass the same check.
  perform pg_advisory_xact_lock(hashtext('sotter-sondhane-news-duplicate-check'));

  new_text := lower(trim(regexp_replace(coalesce(new.title, '') || ' ' || coalesce(new.body, ''), '\s+', ' ', 'g')));

  select exists (
    select 1
    from public.news n
    where coalesce(n.status, '') <> 'rejected'
      and lower(trim(regexp_replace(coalesce(n.title, '') || ' ' || coalesce(n.body, ''), '\s+', ' ', 'g'))) = new_text
  ) into duplicate_found;

  if duplicate_found then
    new.copy_review_required := true;
    new.copy_review_reason := 'পোর্টালের পূর্বের সংবাদের সঙ্গে হুবহু মিল পাওয়া গেছে; অ্যাডমিনের বিশেষ যাচাই প্রয়োজন।';
    new.status := 'pending';
  end if;

  return new;
end;
$$;
REVOKE ALL ON FUNCTION public.reject_duplicate_news() FROM PUBLIC, anon, authenticated;

drop trigger if exists trg_reject_duplicate_news on public.news;
create trigger trg_reject_duplicate_news
before insert on public.news
for each row execute function public.reject_duplicate_news();
