-- Harden the admin-role check so authenticated users can inspect only their own membership row.
-- Safe to apply after portal_admins and is_portal_admin() exist.
drop policy if exists "Users can read own admin membership" on public.portal_admins;
create policy "Users can read own admin membership"
on public.portal_admins
for select
to authenticated
using (user_id = (select auth.uid()));

grant select on public.portal_admins to authenticated;

create or replace function public.is_portal_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select exists (
    select 1
    from public.portal_admins
    where user_id = (select auth.uid())
  );
$function$;

revoke all on function public.is_portal_admin() from public, anon;
grant execute on function public.is_portal_admin() to authenticated;
