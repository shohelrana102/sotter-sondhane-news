-- Live TV: ২৪ ঘণ্টার গণনা লাইভ শেষ হওয়ার সময় থেকে হবে।
-- বিদ্যমান row বা Facebook/YouTube ভিডিও মুছে ফেলা হবে না।
create table if not exists public.portal_live_stream (
 id integer primary key check(id=1), title text not null default '', video_id text not null default '',
 youtube_url text not null default '', facebook_url text not null default '', is_live boolean not null default false,
 started_at timestamptz, ended_at timestamptz, portal_expires_at timestamptz, updated_at timestamptz not null default now()
);
alter table public.portal_live_stream add column if not exists youtube_url text not null default '';
alter table public.portal_live_stream add column if not exists facebook_url text not null default '';
alter table public.portal_live_stream add column if not exists started_at timestamptz;
alter table public.portal_live_stream add column if not exists ended_at timestamptz;
alter table public.portal_live_stream add column if not exists portal_expires_at timestamptz;
alter table public.portal_live_stream enable row level security;
revoke all on public.portal_live_stream from anon, authenticated;
insert into public.portal_live_stream(id,title,video_id,is_live) values(1,'','',false) on conflict(id) do nothing;
