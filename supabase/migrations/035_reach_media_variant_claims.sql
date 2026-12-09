-- Local preparation only. Per-variant claims prevent automatic resubmission.
create table public.reach_media_tasks (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.reach_media_jobs(id),
  variant_index smallint not null check(variant_index between 1 and 5),
  plan jsonb not null check(jsonb_typeof(plan)='object' and length(plan::text)<=35000),
  status text not null default 'planned' check(status in ('planned','sending','submitted','unknown_cost','storage_failed','stored','provider_failed','status_unknown')),
  provider_task_id uuid unique,
  last_polled_at timestamptz,
  check ((status in ('submitted','storage_failed','stored','provider_failed','status_unknown') and provider_task_id is not null) or (status in ('planned','sending','unknown_cost') and provider_task_id is null)),
  unique(job_id,variant_index)
);
alter table public.reach_media_tasks enable row level security;
revoke all on public.reach_media_tasks from public, anon, authenticated, service_role;
grant select on public.reach_media_tasks to authenticated;
create policy "media tasks admin read" on public.reach_media_tasks for select to authenticated using(public.is_cibero_admin() is true);

create function public.prepare_reach_media_tasks(p_job uuid, p_plan jsonb)
returns void language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare job public.reach_media_jobs; n integer; i integer; item jsonb; existing jsonb;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  if p_job is null or jsonb_typeof(p_plan) is distinct from 'array' then raise exception 'Invalid plan' using errcode='22023'; end if;
  n:=jsonb_array_length(p_plan);
  if n not between 2 and 5 then raise exception 'Invalid plan size' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_media_finance'));
  select * into job from public.reach_media_jobs where id=p_job for update;
  if not found or job.status <> 'reserved' then raise exception 'Invalid job' using errcode='22023'; end if;
  for i in 1..n loop
    item:=p_plan->(i-1);
    if jsonb_typeof(item) is distinct from 'object' or jsonb_typeof(item->'prompt') is distinct from 'string' or length(trim(item->>'prompt')) not between 1 and 32000 or jsonb_typeof(item->'preset') is distinct from 'string' or length(item->>'preset') not between 1 and 100 or jsonb_typeof(item->'version') is distinct from 'string' or length(item->>'version') not between 1 and 30 or length(item::text)>35000 then raise exception 'Invalid variant' using errcode='22023'; end if;
  end loop;
  select jsonb_agg(plan order by variant_index) into existing from public.reach_media_tasks where job_id=p_job;
  if existing is not null then
    if existing <> p_plan then raise exception 'Variant plan conflict' using errcode='22023'; end if;
    return;
  end if;
  for i in 1..n loop
    insert into public.reach_media_tasks(job_id,variant_index,plan) values(p_job,i,p_plan->(i-1));
  end loop;
end $$;

create function public.claim_reach_media_task(p_job uuid,p_index integer)
returns boolean language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare task public.reach_media_tasks; job public.reach_media_jobs;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  if p_job is null or p_index is null or p_index not between 1 and 5 then raise exception 'Invalid parameters' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_media_finance'));
  select * into job from public.reach_media_jobs where id=p_job for update;
  if not found or job.status <> 'reserved' then raise exception 'Invalid job' using errcode='22023'; end if;
  if exists(select 1 from public.reach_media_jobs where status='unknown_cost') then raise exception 'Unknown cost blocks generation' using errcode='55000'; end if;
  select * into task from public.reach_media_tasks where job_id=p_job and variant_index=p_index for update;
  if not found then raise exception 'Unknown variant' using errcode='22023'; end if;
  if task.status <> 'planned' then return false; end if;
  if exists(select 1 from public.reach_media_tasks where status in ('sending','unknown_cost')) then raise exception 'Previous submission unresolved' using errcode='55000'; end if;
  update public.reach_media_tasks set status='sending' where id=task.id;
  return true;
end $$;

create function public.finish_reach_media_task(p_job uuid,p_index integer,p_status text,p_provider_task uuid)
returns void language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare task public.reach_media_tasks;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  if p_job is null or p_index is null or p_status is null or p_status not in ('submitted','unknown_cost') or (p_status='submitted' and p_provider_task is null) or (p_status='unknown_cost' and p_provider_task is not null) then raise exception 'Invalid parameters' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_media_finance'));
  select * into task from public.reach_media_tasks where job_id=p_job and variant_index=p_index for update;
  if not found or task.status <> 'sending' then raise exception 'Invalid transition' using errcode='22023'; end if;
  update public.reach_media_tasks set status=p_status,provider_task_id=p_provider_task where id=task.id;
  if p_status='unknown_cost' then update public.reach_media_jobs set status='unknown_cost' where id=p_job and status='reserved'; if not found then raise exception 'Invalid parent state' using errcode='22023'; end if; end if;
end $$;
revoke all on function public.prepare_reach_media_tasks(uuid,jsonb),public.claim_reach_media_task(uuid,integer),public.finish_reach_media_task(uuid,integer,text,uuid) from public,anon,authenticated;
grant execute on function public.prepare_reach_media_tasks(uuid,jsonb),public.claim_reach_media_task(uuid,integer),public.finish_reach_media_task(uuid,integer,text,uuid) to service_role;
-- Until provider billing and durable output reconciliation are implemented,
-- a multi-variant parent cannot be marked reconciled or submitted.
create function public.guard_reach_media_multivariant_settlement() returns trigger
language plpgsql security definer set search_path=pg_catalog,public as $$
begin
  if new.status in ('submitted','reconciled') and old.status is distinct from new.status and exists(select 1 from public.reach_media_tasks where job_id=old.id) then
    if (new.status='reconciled' and old.configuration->>'provider'='simulated' and new.actual_credits=0 and not exists(select 1 from public.reach_media_tasks where job_id=old.id and status <> 'submitted')) is not true then
      raise exception 'Multi-variant live settlement is not enabled' using errcode='55000';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.guard_reach_media_multivariant_settlement() from public,anon,authenticated,service_role;
create trigger guard_reach_media_multivariant_settlement before update of status on public.reach_media_jobs for each row execute function public.guard_reach_media_multivariant_settlement();
-- A known task ID may be polled again, but the provider must never be resubmitted.
-- No live cost is inferred from success, failure, or file persistence.
create function public.record_reach_media_result(p_job uuid,p_index integer,p_status text)
returns void language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare task public.reach_media_tasks;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  if p_job is null or p_index is null or p_status is null or p_status not in ('stored','storage_failed','provider_failed','status_unknown') then raise exception 'Invalid parameters' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_media_finance'));
  select * into task from public.reach_media_tasks where job_id=p_job and variant_index=p_index for update;
  if not found or task.status not in ('submitted','storage_failed','status_unknown','stored') or (task.status='stored' and p_status <> 'stored') then raise exception 'Invalid transition' using errcode='22023'; end if;
  if p_status='stored' and not exists(select 1 from public.reach_media_sessions s join public.reach_media_assets a on a.session_id=s.id where s.financial_job_id=p_job and a.variant_index=p_index) then raise exception 'Stored asset required' using errcode='22023'; end if;
  update public.reach_media_tasks set status=p_status where id=task.id;
  update public.reach_media_jobs set status='unknown_cost' where id=p_job and status='reserved' and configuration->>'provider'='live';
end $$;
revoke all on function public.record_reach_media_result(uuid,integer,text) from public,anon,authenticated;
grant execute on function public.record_reach_media_result(uuid,integer,text) to service_role;
-- Rate limit read-only provider polling across workers; never starts a task.
create function public.claim_reach_media_poll(p_job uuid,p_index integer) returns boolean
language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare task public.reach_media_tasks;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  if p_job is null or p_index is null or p_index not between 1 and 5 then raise exception 'Invalid parameters' using errcode='22023'; end if;
  select * into task from public.reach_media_tasks where job_id=p_job and variant_index=p_index for update;
  if not found or task.status not in ('submitted','storage_failed','status_unknown','stored') or task.provider_task_id is null then raise exception 'Task cannot be polled' using errcode='22023'; end if;
  if task.last_polled_at is not null and task.last_polled_at > clock_timestamp() - interval '5 seconds' then return false; end if;
  update public.reach_media_tasks set last_polled_at=clock_timestamp() where id=task.id;
  return true;
end $$;
revoke all on function public.claim_reach_media_poll(uuid,integer) from public,anon,authenticated;
grant execute on function public.claim_reach_media_poll(uuid,integer) to service_role;
