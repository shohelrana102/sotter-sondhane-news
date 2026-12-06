-- সত্যের সন্ধানে সব সময়: YouTube Live embed settings
-- Supabase SQL Editor-এ একবার চালান।
create table if not exists public.portal_live_stream (
  id integer primary key check (id = 1),
  title text not null default '',
  video_id text not null default '',
  is_live boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.portal_live_stream enable row level security;
revoke all on public.portal_live_stream from anon, authenticated;
insert into public.portal_live_stream (id, title, video_id, is_live)
values (1, '', '', false)
on conflict (id) do nothing;
