-- Prepared locally only. Do not apply remotely without explicit approval.
create table public.reach_ai_settings (id boolean primary key default true check(id), enabled boolean not null default false, daily_request_limit integer not null default 20 check(daily_request_limit between 0 and 1000), daily_token_limit integer not null default 50000 check(daily_token_limit between 0 and 10000000), total_budget_micros bigint not null default 5000000 check(total_budget_micros between 0 and 5000000), updated_at timestamptz not null default now(), updated_by uuid references auth.users(id));
create table public.reach_ai_budget_reservations (id uuid primary key default gen_random_uuid(), generation_id uuid references public.reach_ai_generations(id) on delete set null, status text not null check(status in ('reserved','reconciled','unknown_cost')), estimated_micros bigint not null check(estimated_micros > 0), actual_micros bigint check(actual_micros >= 0), estimated_tokens integer not null check(estimated_tokens > 0), actual_tokens integer check(actual_tokens >= 0), created_at timestamptz not null default now(), reconciled_at timestamptz, reconciled_by uuid references auth.users(id), unique(generation_id));
alter table public.reach_ai_settings enable row level security; alter table public.reach_ai_budget_reservations enable row level security;
revoke all on public.reach_ai_settings, public.reach_ai_budget_reservations from anon, authenticated;
grant select on public.reach_ai_settings, public.reach_ai_budget_reservations to authenticated;
create policy "CibeRO admins read AI controls" on public.reach_ai_settings for select to authenticated using(public.is_cibero_admin());
create policy "CibeRO admins read AI reservations" on public.reach_ai_budget_reservations for select to authenticated using(public.is_cibero_admin());
create or replace function public.reserve_reach_ai_budget(p_generation_id uuid, p_estimated_micros bigint, p_estimated_tokens integer) returns uuid language plpgsql security definer set search_path=public as $$ declare cfg public.reach_ai_settings; cumulative bigint; day_tokens bigint; day_requests integer; rid uuid; begin if not public.is_cibero_admin() then raise exception 'Acces interzis.' using errcode='42501'; end if; if p_generation_id is null or p_estimated_micros <= 0 or p_estimated_tokens <= 0 then raise exception 'Parametri de buget invalizi.' using errcode='22023'; end if; perform pg_advisory_xact_lock(hashtext('reach_ai_budget')); select * into cfg from public.reach_ai_settings where id=true for update; if not found or not cfg.enabled then raise exception 'AI live este dezactivat.' using errcode='42501'; end if; select coalesce(sum(coalesce(actual_micros,estimated_micros)),0) into cumulative from public.reach_ai_budget_reservations where status in ('reserved','reconciled','unknown_cost'); select coalesce(sum(estimated_tokens),0), count(*) into day_tokens,day_requests from public.reach_ai_budget_reservations where created_at>=date_trunc('day',now()) and status in ('reserved','reconciled','unknown_cost'); if cumulative+p_estimated_micros>cfg.total_budget_micros or day_tokens+p_estimated_tokens>cfg.daily_token_limit or day_requests>=cfg.daily_request_limit then raise exception 'Bugetul AI nu permite această cerere.' using errcode='22023'; end if; insert into public.reach_ai_budget_reservations(generation_id,status,estimated_micros,estimated_tokens) values(p_generation_id,'reserved',p_estimated_micros,p_estimated_tokens) returning id into rid; return rid; end $$;
create or replace function public.reconcile_reach_ai_budget(p_reservation_id uuid, p_actual_micros bigint, p_actual_tokens integer, p_cost_known boolean) returns void language plpgsql security definer set search_path=public as $$ begin if not public.is_cibero_admin() then raise exception 'Acces interzis.' using errcode='42501'; end if; if p_reservation_id is null or p_actual_micros<0 or p_actual_tokens<0 then raise exception 'Parametri de reconciliere invalizi.' using errcode='22023'; end if; update public.reach_ai_budget_reservations set status=case when p_cost_known then 'reconciled' else 'unknown_cost' end, actual_micros=case when p_cost_known then p_actual_micros else null end, actual_tokens=case when p_cost_known then p_actual_tokens else null end, reconciled_at=now(), reconciled_by=auth.uid() where id=p_reservation_id and status='reserved'; if not found then raise exception 'Rezervare inexistentă sau deja reconciliată.' using errcode='P0002'; end if; end $$;
revoke all on function public.reserve_reach_ai_budget(uuid,bigint,integer), public.reconcile_reach_ai_budget(uuid,bigint,integer,boolean) from public, anon; grant execute on function public.reserve_reach_ai_budget(uuid,bigint,integer), public.reconcile_reach_ai_budget(uuid,bigint,integer,boolean) to authenticated;
insert into public.reach_ai_settings(id) values(true);

-- The browser may read its drafts, but only audited server-side functions can
-- create or alter them.  This keeps provider, token and cost metadata intact.
revoke insert, update, delete on public.reach_ai_generations from authenticated;

create or replace function public.create_reach_ai_draft(
  p_task_type text, p_input_summary text, p_output jsonb, p_model text, p_usage jsonb
) returns public.reach_ai_generations language plpgsql security definer set search_path=public as $$
declare draft public.reach_ai_generations;
begin
  if not public.is_cibero_admin() then raise exception 'Acces interzis.' using errcode='42501'; end if;
  if p_task_type not in ('campaign', 'content') or length(trim(coalesce(p_input_summary, ''))) not between 20 and 3000
    or jsonb_typeof(p_output) <> 'object' or length(coalesce(p_model, '')) > 120 or jsonb_typeof(p_usage) <> 'object' then
    raise exception 'Parametrii draftului sunt invalizi.' using errcode='22023';
  end if;
  insert into public.reach_ai_generations(task_type,status,input_summary,output,model,usage)
  values (p_task_type, 'draft', p_input_summary, p_output, p_model, p_usage) returning * into draft;
  return draft;
end $$;

create or replace function public.save_reach_ai_draft_content(p_id uuid, p_content text)
returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_cibero_admin() then raise exception 'Acces interzis.' using errcode='42501'; end if;
  if p_id is null or length(trim(coalesce(p_content, ''))) > 6000 then raise exception 'Parametrii draftului sunt invalizi.' using errcode='22023'; end if;
  update public.reach_ai_generations set output = jsonb_set(coalesce(output, '{}'::jsonb), '{content}', to_jsonb(p_content), true)
  where id = p_id;
  if not found then raise exception 'Draft inexistent.' using errcode='P0002'; end if;
end $$;

revoke all on function public.create_reach_ai_draft(text,text,jsonb,text,jsonb), public.save_reach_ai_draft_content(uuid,text) from public, anon;
grant execute on function public.create_reach_ai_draft(text,text,jsonb,text,jsonb), public.save_reach_ai_draft_content(uuid,text) to authenticated;

-- Fail closed until draft creation is wired to the authenticated backend.
-- In particular, browser clients must never supply model or usage metadata.
revoke execute on function public.create_reach_ai_draft(text,text,jsonb,text,jsonb) from authenticated;

create function public.create_reach_simulated_draft(p_task_type text, p_input_summary text, p_content jsonb)
returns public.reach_ai_generations language plpgsql security definer set search_path=public as $$
declare draft public.reach_ai_generations;
begin
  if public.is_cibero_admin() is distinct from true then raise exception 'Acces interzis.' using errcode='42501'; end if;
  if p_task_type is null or p_task_type not in ('campaign','content') or length(trim(coalesce(p_input_summary,''))) not between 20 and 3000 or jsonb_typeof(p_content) is distinct from 'object' then raise exception 'Parametri invalizi.' using errcode='22023'; end if;
  insert into public.reach_ai_generations(task_type,status,input_summary,output,model,usage,created_by)
  values(p_task_type,'draft',p_input_summary,p_content - 'provider' || '{"provider":"simulated"}'::jsonb,'simulated','{"requests":0,"input_tokens":0,"output_tokens":0,"estimated_usd":0}'::jsonb,auth.uid()) returning * into draft;
  return draft;
end $$;
revoke all on function public.create_reach_simulated_draft(text,text,jsonb) from public, anon;
grant execute on function public.create_reach_simulated_draft(text,text,jsonb) to authenticated;

-- Financial operations are backend-only. Browser JWTs, including admins, have
-- no execute grant and cannot choose the claimed provider cost.
revoke all on function public.reserve_reach_ai_budget(uuid,bigint,integer), public.reconcile_reach_ai_budget(uuid,bigint,integer,boolean) from public, anon, authenticated;
grant execute on function public.reserve_reach_ai_budget(uuid,bigint,integer), public.reconcile_reach_ai_budget(uuid,bigint,integer,boolean) to service_role;
alter table public.reach_ai_budget_reservations add constraint reach_ai_reservation_state_integrity check ((status='reserved' and actual_micros is null and actual_tokens is null and reconciled_at is null) or (status='unknown_cost' and actual_micros is null and actual_tokens is null and reconciled_at is not null) or (status='reconciled' and actual_micros is not null and actual_tokens is not null and reconciled_at is not null));

create or replace function public.reserve_reach_ai_budget(p_generation_id uuid, p_estimated_micros bigint, p_estimated_tokens integer) returns uuid language plpgsql security definer set search_path=public as $$ declare cfg public.reach_ai_settings; cumulative bigint; day_tokens bigint; day_requests integer; rid uuid; begin if auth.role() <> 'service_role' then raise exception 'Acces exclusiv backend.' using errcode='42501'; end if; if p_generation_id is null or p_estimated_micros is null or p_estimated_tokens is null or p_estimated_micros<=0 or p_estimated_tokens<=0 then raise exception 'Parametri de buget invalizi.' using errcode='22023'; end if; perform 1 from public.reach_ai_generations where id=p_generation_id and status='draft'; if not found then raise exception 'Draft invalid pentru rezervare.' using errcode='22023'; end if; perform pg_advisory_xact_lock(hashtext('reach_ai_budget')); select * into cfg from public.reach_ai_settings where id=true for update; if not found or not cfg.enabled then raise exception 'AI live este dezactivat.' using errcode='42501'; end if; select coalesce(sum(coalesce(actual_micros,estimated_micros)),0) into cumulative from public.reach_ai_budget_reservations where status in ('reserved','reconciled','unknown_cost'); select coalesce(sum(estimated_tokens),0), count(*) into day_tokens,day_requests from public.reach_ai_budget_reservations where created_at>=date_trunc('day',now()) and status in ('reserved','reconciled','unknown_cost'); if cumulative+p_estimated_micros>cfg.total_budget_micros or day_tokens+p_estimated_tokens>cfg.daily_token_limit or day_requests>=cfg.daily_request_limit then raise exception 'Bugetul AI nu permite această cerere.' using errcode='22023'; end if; insert into public.reach_ai_budget_reservations(generation_id,status,estimated_micros,estimated_tokens) values(p_generation_id,'reserved',p_estimated_micros,p_estimated_tokens) returning id into rid; return rid; end $$;
create or replace function public.reconcile_reach_ai_budget(p_reservation_id uuid, p_actual_micros bigint, p_actual_tokens integer, p_cost_known boolean) returns void language plpgsql security definer set search_path=public as $$ begin if auth.role() <> 'service_role' then raise exception 'Acces exclusiv backend.' using errcode='42501'; end if; if p_reservation_id is null or p_cost_known is null or (p_cost_known and (p_actual_micros is null or p_actual_tokens is null or p_actual_micros<0 or p_actual_tokens<0)) then raise exception 'Parametri de reconciliere invalizi.' using errcode='22023'; end if; update public.reach_ai_budget_reservations set status=case when p_cost_known then 'reconciled' else 'unknown_cost' end, actual_micros=case when p_cost_known then p_actual_micros else null end, actual_tokens=case when p_cost_known then p_actual_tokens else null end, reconciled_at=now(), reconciled_by=null where id=p_reservation_id and status='reserved'; if not found then raise exception 'Rezervare inexistentă sau deja reconciliată.' using errcode='P0002'; end if; end $$;
