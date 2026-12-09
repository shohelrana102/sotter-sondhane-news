-- Atomic per-IP digest throttling. Raw IP addresses are never stored.
create or replace function public.consume_safety_intake_limit(p_ip_digest text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  if p_ip_digest is null or p_ip_digest !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  insert into public.journalist_safety_intake_limits(ip_digest, window_started_at, request_count)
  values (p_ip_digest, now(), 1)
  on conflict (ip_digest) do update
    set window_started_at = case
          when public.journalist_safety_intake_limits.window_started_at < now() - interval '1 hour' then now()
          else public.journalist_safety_intake_limits.window_started_at
        end,
        request_count = case
          when public.journalist_safety_intake_limits.window_started_at < now() - interval '1 hour' then 1
          else public.journalist_safety_intake_limits.request_count + 1
        end
  returning request_count into current_count;

  return current_count <= 5;
end;
$$;
revoke all on function public.consume_safety_intake_limit(text) from public, anon, authenticated;
grant execute on function public.consume_safety_intake_limit(text) to service_role;
