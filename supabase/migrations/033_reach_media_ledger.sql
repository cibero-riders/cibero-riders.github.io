-- MEDIA-001 preparation only. Never apply remotely without explicit approval.
-- The multimedia ledger is separate from the text-generation ledger.
create table public.reach_media_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  budget_credits integer not null default 200 check (budget_credits between 0 and 200)
);
insert into public.reach_media_settings(singleton) values(true);
create table public.reach_media_jobs (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null unique,
  created_by uuid not null references auth.users(id),
  configuration jsonb not null check (jsonb_typeof(configuration) = 'object'),
  estimated_credits integer not null check (estimated_credits between 1 and 200),
  actual_credits integer,
  status text not null default 'reserved' check(status in ('reserved','submitted','unknown_cost','reconciled')),
  provider_task_id uuid unique,
  created_at timestamptz not null default now(),
  check ((status in ('reserved','submitted','unknown_cost') and actual_credits is null) or
         (status = 'reconciled' and actual_credits is not null and actual_credits between 0 and estimated_credits)),
  check (status <> 'submitted' or provider_task_id is not null)
);
alter table public.reach_media_settings enable row level security;
alter table public.reach_media_jobs enable row level security;
revoke all on public.reach_media_settings, public.reach_media_jobs from public, anon, authenticated, service_role;
grant select on public.reach_media_settings, public.reach_media_jobs to authenticated;
create policy "media settings admin read" on public.reach_media_settings for select to authenticated using (public.is_cibero_admin() is true);
create policy "media jobs admin read" on public.reach_media_jobs for select to authenticated using (public.is_cibero_admin() is true);

create function public.reserve_reach_media_job(p_request uuid, p_user uuid, p_configuration jsonb, p_credits integer)
returns table(job_id uuid, should_submit boolean) language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare existing public.reach_media_jobs; settings public.reach_media_settings; used bigint;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  if p_request is null or p_user is null or p_credits is null or p_credits not between 1 and 200 or jsonb_typeof(p_configuration) is distinct from 'object' or length(p_configuration::text) > 40000 then raise exception 'Invalid parameters' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_media_finance'));
  select * into existing from public.reach_media_jobs where request_key=p_request;
  if found then
    if existing.created_by <> p_user or existing.estimated_credits <> p_credits or existing.configuration <> p_configuration then raise exception 'Idempotency conflict' using errcode='22023'; end if;
    return query select existing.id, false; return;
  end if;
  select * into settings from public.reach_media_settings where singleton=true for update;
  if not found or settings.enabled is not true then raise exception 'Media is disabled' using errcode='42501'; end if;
  if exists(select 1 from public.reach_media_jobs where status='unknown_cost') then raise exception 'Unknown cost blocks generation' using errcode='55000'; end if;
  select coalesce(sum(coalesce(actual_credits,estimated_credits)),0) into used from public.reach_media_jobs;
  if used + p_credits > settings.budget_credits then raise exception 'Media budget exceeded' using errcode='22023'; end if;
  insert into public.reach_media_jobs(request_key,created_by,configuration,estimated_credits) values(p_request,p_user,p_configuration,p_credits) returning id into job_id;
  should_submit := true; return next;
end $$;

create function public.mark_reach_media_job(p_job uuid, p_status text, p_task uuid, p_actual integer)
returns void language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare job public.reach_media_jobs;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  if p_job is null or p_status is null or p_status not in ('submitted','unknown_cost','reconciled') then raise exception 'Invalid parameters' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_media_finance'));
  select * into job from public.reach_media_jobs where id=p_job for update;
  if not found then raise exception 'Unknown job' using errcode='22023'; end if;
  if p_status='submitted' then
    if job.status <> 'reserved' or p_task is null or p_actual is not null then raise exception 'Invalid transition' using errcode='22023'; end if;
    update public.reach_media_jobs set status='submitted',provider_task_id=p_task where id=p_job;
  elsif p_status='unknown_cost' then
    if job.status not in ('reserved','submitted') or p_task is not null or p_actual is not null then raise exception 'Invalid transition' using errcode='22023'; end if;
    update public.reach_media_jobs set status='unknown_cost' where id=p_job;
  else
    if job.status not in ('reserved','submitted') or p_task is not null or p_actual is null or p_actual not between 0 and job.estimated_credits then raise exception 'Invalid transition' using errcode='22023'; end if;
    update public.reach_media_jobs set status='reconciled',actual_credits=p_actual where id=p_job;
  end if;
end $$;
revoke all on function public.reserve_reach_media_job(uuid,uuid,jsonb,integer), public.mark_reach_media_job(uuid,text,uuid,integer) from public, anon, authenticated;
grant execute on function public.reserve_reach_media_job(uuid,uuid,jsonb,integer), public.mark_reach_media_job(uuid,text,uuid,integer) to service_role;
-- Backend-only summary; the browser cannot forge ledger state or totals.
create function public.reach_media_budget_status()
returns table(budget_credits integer,confirmed_credits bigint,held_credits bigint,available_credits bigint,uncertain boolean,enabled boolean)
language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare settings public.reach_media_settings; confirmed bigint; held bigint; uncertain_value boolean;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  select * into settings from public.reach_media_settings where singleton=true;
  if not found then raise exception 'Missing settings' using errcode='55000'; end if;
  select coalesce(sum(actual_credits) filter(where status='reconciled'),0),coalesce(sum(estimated_credits) filter(where status<>'reconciled'),0),coalesce(bool_or(status='unknown_cost'),false)
    into confirmed,held,uncertain_value from public.reach_media_jobs;
  return query select settings.budget_credits,confirmed,held,greatest(settings.budget_credits::bigint-confirmed-held,0),uncertain_value,settings.enabled;
end $$;
revoke all on function public.reach_media_budget_status() from public,anon,authenticated;
grant execute on function public.reach_media_budget_status() to service_role;
