-- Concurrent Live Sessions v1
-- Draft only. Review and run manually in Supabase SQL Editor after owner approval.
-- Existing portal_live_stream legacy row is preserved and is not modified.

create extension if not exists pgcrypto;

alter table public.portal_reporters
  add column if not exists live_enabled boolean not null default true;

create table if not exists public.portal_live_settings (
  id integer primary key check (id = 1),
  representative_live_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

insert into public.portal_live_settings(id, representative_live_enabled)
values (1, true)
on conflict (id) do nothing;

create table if not exists public.portal_live_sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 5 and 160),
  origin text not null check (char_length(trim(origin)) between 2 and 180),
  description text not null check (char_length(trim(description)) between 10 and 1200),
  started_by uuid not null,
  started_by_role text not null check (started_by_role in ('representative','admin')),
  started_by_name text not null default '',
  youtube_url text not null default '',
  facebook_url text not null default '',
  is_live boolean not null default true,
  portal_visible boolean not null default true,
  is_featured boolean not null default false,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  portal_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint portal_live_session_destination check (youtube_url <> '' or facebook_url <> ''),
  constraint portal_live_session_end_state check (
    (is_live and ended_at is null and portal_expires_at is null)
    or
    (not is_live and ended_at is not null and portal_expires_at is not null)
  )
);

create index if not exists portal_live_sessions_public_idx
  on public.portal_live_sessions (portal_visible, is_live, started_at desc);
create index if not exists portal_live_sessions_owner_idx
  on public.portal_live_sessions (started_by, is_live);
create unique index if not exists portal_live_one_active_session_per_owner
  on public.portal_live_sessions (started_by)
  where is_live = true;

create table if not exists public.portal_live_audit (
  id bigint generated always as identity primary key,
  session_id uuid,
  actor_id uuid not null,
  actor_role text not null check (actor_role in ('representative','admin')),
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists portal_live_audit_session_idx
  on public.portal_live_audit (session_id, created_at desc);

alter table public.portal_live_settings enable row level security;
alter table public.portal_live_sessions enable row level security;
alter table public.portal_live_audit enable row level security;

revoke all on public.portal_live_settings from anon, authenticated;
revoke all on public.portal_live_sessions from anon, authenticated;
revoke all on public.portal_live_audit from anon, authenticated;

grant all on public.portal_live_settings to service_role;
grant all on public.portal_live_sessions to service_role;
grant all on public.portal_live_audit to service_role;
grant usage, select on sequence public.portal_live_audit_id_seq to service_role;

comment on table public.portal_live_sessions is
  'Independent concurrent live sessions. All writes go through server-side authorization in /api/live-sessions.';
comment on column public.portal_live_sessions.started_by is
  'Immutable authenticated Supabase Auth user UUID. Representatives can end only their own session.';
