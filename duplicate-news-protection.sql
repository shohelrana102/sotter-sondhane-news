-- Exact duplicate protection for all submissions, including concurrent requests.
-- Run manually in Supabase SQL Editor only after reviewing the migration.
create or replace function public.reject_duplicate_news()
returns trigger
language plpgsql
security definer
set search_path = public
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
    raise exception using
      errcode = '23505',
      message = 'DUPLICATE_NEWS: হুবহু একই শিরোনাম ও সম্পূর্ণ সংবাদ আগে জমা হয়েছে। নতুন তথ্য বা আপডেটসহ প্রতিবেদন জমা দেওয়া যাবে।';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_reject_duplicate_news on public.news;
create trigger trg_reject_duplicate_news
before insert on public.news
for each row execute function public.reject_duplicate_news();
