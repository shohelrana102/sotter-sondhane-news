-- Live moderation lifecycle and policy acceptance.
-- Apply to the isolated/test Supabase project first. Do not run on production without owner approval.

alter table public.portal_live_sessions
  add column if not exists lifecycle_state text not null default 'live',
  add column if not exists paused_at timestamptz,
  add column if not exists paused_by uuid,
  add column if not exists resumed_at timestamptz,
  add column if not exists resumed_by uuid,
  add column if not exists retired_at timestamptz,
  add column if not exists retired_by uuid,
  add column if not exists policy_accepted_at timestamptz,
  add column if not exists policy_version text not null default '';

alter table public.portal_live_sessions
  drop constraint if exists portal_live_sessions_lifecycle_state_check;
alter table public.portal_live_sessions
  add constraint portal_live_sessions_lifecycle_state_check
  check (lifecycle_state in ('live','paused','ended','deleted'));

-- Preserve the existing one-active-session-per-owner unique index.
-- A paused session deliberately keeps is_live=true and therefore reserves its owner's slot.
update public.portal_live_sessions
set lifecycle_state = case when is_live then 'live' else 'ended' end
where lifecycle_state is null or lifecycle_state not in ('live','paused','ended','deleted');

create index if not exists portal_live_sessions_lifecycle_idx
  on public.portal_live_sessions (lifecycle_state, portal_visible, started_at desc);

comment on column public.portal_live_sessions.lifecycle_state is
  'live/paused/ended/deleted. Paused sessions keep is_live=true to reserve the owner active slot.';
comment on column public.portal_live_sessions.policy_version is
  'Version of the live broadcast policy accepted by the representative/admin before session creation.';
