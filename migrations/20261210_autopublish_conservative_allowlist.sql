-- Conservative first-release policy: only stories and poems can be auto-published.
-- All actual news categories remain under explicit editor approval.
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
  if not found or cfg.enabled is not true then return; end if;

  return query
  update public.news n
     set status = 'approved'
   where n.status = 'pending'
     and n.created_at <= p_now - make_interval(hours => cfg.delay_hours)
     and coalesce(n.copy_review_required, false) = false
     and coalesce(n.category, '') in ('গল্প','কবিতা')
     and char_length(trim(coalesce(n.title,''))) between 5 and 180
     and char_length(trim(coalesce(n.body,''))) between 20 and 12000
     and length(trim(coalesce(n.image_url,''))) > 0
     and coalesce(n.source_url,'') !~* '^http://'
  returning n.id;
end;
$$;
revoke all on function public.auto_publish_eligible_news(timestamptz) from public, anon, authenticated;
grant execute on function public.auto_publish_eligible_news(timestamptz) to service_role;
