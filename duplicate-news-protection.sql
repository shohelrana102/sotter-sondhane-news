-- Duplicate-news protection for all submissions, including concurrent requests.
-- Run manually in Supabase SQL Editor only after reviewing the migration.
create extension if not exists pg_trgm;

create or replace function public.reject_duplicate_news()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  new_title text;
  new_text text;
  duplicate_found boolean;
begin
  -- Serialize inserts so two simultaneous submissions cannot pass the same check.
  perform pg_advisory_xact_lock(hashtext('sotter-sondhane-news-duplicate-check'));

  new_title := lower(regexp_replace(coalesce(new.title, ''), '[^[:alnum:][:alpha:][:digit:] ]', ' ', 'g'));
  new_title := trim(regexp_replace(new_title, '\s+', ' ', 'g'));
  new_text := lower(regexp_replace(coalesce(new.title, '') || ' ' || coalesce(new.body, ''), '[^[:alnum:][:alpha:][:digit:] ]', ' ', 'g'));
  new_text := trim(regexp_replace(new_text, '\s+', ' ', 'g'));

  select exists (
    select 1
    from public.news n
    where coalesce(n.status, '') <> 'rejected'
      and (
        lower(trim(regexp_replace(coalesce(n.title, ''), '\s+', ' ', 'g'))) = new_title
        or similarity(
          lower(regexp_replace(coalesce(n.title, ''), '[^[:alnum:][:alpha:][:digit:] ]', ' ', 'g')),
          new_title
        ) >= 0.78
        or similarity(
          lower(regexp_replace(coalesce(n.title, '') || ' ' || coalesce(n.body, ''), '[^[:alnum:][:alpha:][:digit:] ]', ' ', 'g')),
          new_text
        ) >= 0.68
      )
  ) into duplicate_found;

  if duplicate_found then
    raise exception using
      errcode = '23505',
      message = 'DUPLICATE_NEWS: একই বা কাছাকাছি সংবাদ আগে জমা হয়েছে/প্রকাশিত হয়েছে। নতুন তথ্য ও নিজস্ব প্রতিবেদন ছাড়া পুনরায় জমা দেওয়া যাবে না।';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_reject_duplicate_news on public.news;
create trigger trg_reject_duplicate_news
before insert on public.news
for each row execute function public.reject_duplicate_news();
