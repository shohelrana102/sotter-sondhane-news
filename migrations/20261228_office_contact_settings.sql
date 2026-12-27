-- Office phone is a separate channel from WhatsApp.
-- Apply to the isolated Test project first; Production requires separate owner approval.
create table if not exists public.portal_contact_settings (
  id integer primary key check (id = 1),
  office_phone text not null default '',
  office_phone_public boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
insert into public.portal_contact_settings (id)
values (1)
on conflict (id) do nothing;
alter table public.portal_contact_settings enable row level security;
revoke all on public.portal_contact_settings from public, anon, authenticated;
grant select, insert, update on public.portal_contact_settings to service_role;
