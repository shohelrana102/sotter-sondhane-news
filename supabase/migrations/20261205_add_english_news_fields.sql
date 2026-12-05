-- Add optional English translations without changing or removing existing Bengali fields.
-- Existing published Bengali-only stories remain valid; English readers see an explicit
-- "English version not available" message until an editor adds the translation.
alter table public.news
  add column if not exists title_en text,
  add column if not exists body_en text;

comment on column public.news.title_en is 'English headline for the same news story; nullable until translated.';
comment on column public.news.body_en is 'English full text for the same news story; nullable until translated.';
