-- Add optional English translations without changing or removing existing Bengali fields.
-- Existing published Bengali-only stories remain valid; English readers see an explicit
-- "English version not available" message until an editor adds the translation.
alter table public.news
  add column if not exists title_en text,
  add column if not exists body_en text;

comment on column public.news.title_en is 'English headline for the same news story; nullable until translated.';
comment on column public.news.body_en is 'English full text for the same news story; nullable until translated.';

-- Exact duplicate protection for both Bengali and English story versions.
-- The English columns are added before this function is installed.
-- Run manually in Supabase SQL Editor only after reviewing and approving the migration.
create or replace function public.reject_duplicate_news()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_text text;
  new_text_en text;
  duplicate_found boolean;
begin
  -- Serialize inserts so simultaneous submissions cannot pass the same check.
  perform pg_advisory_xact_lock(hashtext('sotter-sondhane-news-duplicate-check'));

  new_text := lower(trim(regexp_replace(coalesce(new.title, '') || ' ' || coalesce(new.body, ''), '\s+', ' ', 'g')));
  new_text_en := lower(trim(regexp_replace(coalesce(new.title_en, '') || ' ' || coalesce(new.body_en, ''), '\s+', ' ', 'g')));

  select exists (
    select 1
    from public.news n
    where coalesce(n.status, '') <> 'rejected'
      and (
        lower(trim(regexp_replace(coalesce(n.title, '') || ' ' || coalesce(n.body, ''), '\s+', ' ', 'g'))) = new_text
        or (
          new_text_en <> ''
          and lower(trim(regexp_replace(coalesce(n.title_en, '') || ' ' || coalesce(n.body_en, ''), '\s+', ' ', 'g'))) = new_text_en
        )
      )
  ) into duplicate_found;

  if duplicate_found then
    raise exception using
      errcode = '23505',
      message = 'DUPLICATE_NEWS: একই সংবাদ বাংলা বা ইংরেজি—যেকোনো সংস্করণে আগে জমা হয়েছে। নতুন তথ্য বা আপডেটসহ প্রতিবেদন জমা দিন।';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_reject_duplicate_news on public.news;
create trigger trg_reject_duplicate_news
before insert on public.news
for each row execute function public.reject_duplicate_news();
