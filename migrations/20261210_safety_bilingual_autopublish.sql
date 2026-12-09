-- Release candidate: Journalist Protection Desk, bilingual article fields and guarded 8-hour publishing.
-- Apply to isolated Test Supabase first. Never run on Production without review/approval.

-- 1) Bilingual article fields. Existing Bengali fields remain canonical fallback.
alter table public.news
  add column if not exists title_en text not null default '',
  add column if not exists body_en text not null default '',
  add column if not exists language_status text not null default 'bn_only',
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid;

alter table public.news
  drop constraint if exists news_language_status_check;
alter table public.news
  add constraint news_language_status_check
  check (language_status in ('bn_only','translation_pending','bilingual'));

-- 2) Journalist Protection Desk: public intake is mediated by a server API only.
create table if not exists public.journalist_safety_reports (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  category text not null check (category in ('threat','harassment','legal','digital_security','other')),
  urgency text not null default 'normal' check (urgency in ('normal','urgent','immediate')),
  incident_summary text not null check (char_length(incident_summary) between 30 and 5000),
  incident_location text not null default '',
  occurred_at timestamptz,
  contact_name text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  contact_preference text not null default 'email' check (contact_preference in ('email','phone','none')),
  consent_to_contact boolean not null default false,
  status text not null default 'new' check (status in ('new','reviewing','referred','resolved','closed')),
  admin_notes text not null default '',
  assigned_to uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists journalist_safety_reports_status_created_idx
  on public.journalist_safety_reports(status, created_at desc);
alter table public.journalist_safety_reports enable row level security;
revoke all on public.journalist_safety_reports from anon, authenticated;
grant all on public.journalist_safety_reports to service_role;

-- Basic submission throttling stores a one-way IP digest, never the raw address.
create table if not exists public.journalist_safety_intake_limits (
  ip_digest text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1 check (request_count between 1 and 20)
);
alter table public.journalist_safety_intake_limits enable row level security;
revoke all on public.journalist_safety_intake_limits from anon, authenticated;
grant all on public.journalist_safety_intake_limits to service_role;

-- 3) Delayed publishing controls. Default OFF: admin must explicitly enable it.
create table if not exists public.news_auto_publish_settings (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default false,
  delay_hours integer not null default 8 check (delay_hours between 8 and 72),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
insert into public.news_auto_publish_settings(id, enabled, delay_hours)
values (1, false, 8)
on conflict (id) do nothing;
alter table public.news_auto_publish_settings enable row level security;
revoke all on public.news_auto_publish_settings from anon, authenticated;
grant all on public.news_auto_publish_settings to service_role;

-- Auto-publish only safe ordinary categories, only when all checks pass and no admin action exists.
-- Sensitive categories and copy-review flagged stories are explicitly excluded.
create or replace function public.auto_publish_eligible_news(p_now timestamptz default now())
returns setof bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg public.news_auto_publish_settings%rowtype;
begin
  select * into cfg from public.news_auto_publish_settings where id = 1;
  if not found or cfg.enabled is not true then
    return;
  end if;

  return query
  update public.news n
     set status = 'approved'
   where n.status = 'pending'
     and n.created_at <= p_now - make_interval(hours => cfg.delay_hours)
     and coalesce(n.copy_review_required, false) = false
     and coalesce(n.category, '') in ('গল্প','কবিতা','সোশ্যাল মিডিয়া','অর্থনীতি','খেলাধুলার খবর')
     and char_length(trim(coalesce(n.title,''))) between 5 and 180
     and char_length(trim(coalesce(n.body,''))) between 20 and 12000
     and length(trim(coalesce(n.image_url,''))) > 0
     and coalesce(n.source_url,'') !~* '^http://'
     and not exists (
       select 1 from public.news_auto_publish_settings s
       where s.id=1 and s.enabled is false
     )
  returning n.id;
end;
$$;
revoke all on function public.auto_publish_eligible_news(timestamptz) from public, anon, authenticated;
grant execute on function public.auto_publish_eligible_news(timestamptz) to service_role;

comment on table public.journalist_safety_reports is
  'Restricted safety intake. Contact details are optional and visible only to authorized admins through the server API. No promise of absolute anonymity.';
comment on table public.news_auto_publish_settings is
  'Auto-publish is OFF by default. Sensitive categories are never eligible; admin can pause at any time.';
