-- Local preparation only. Remote application requires separate approval.
-- Service-only evidence records are append-only for API roles.
create table public.reach_ai_financial_evidence (
  id bigint generated always as identity primary key,
  reservation_id uuid not null references public.reach_ai_budget_reservations(id),
  kind text not null check (kind in ('overrun', 'verified_recovery')),
  verified_micros bigint not null check (verified_micros >= 0),
  verified_tokens integer not null check (verified_tokens >= 0),
  evidence_ref text,
  created_at timestamptz not null default now(),
  check ((kind = 'overrun' and evidence_ref is null) or
         (kind = 'verified_recovery' and evidence_ref ~ '^(resp_[A-Za-z0-9_-]{8,180}|openai-usage:[A-Za-z0-9._:-]{8,180})$'))
);
alter table public.reach_ai_financial_evidence enable row level security;
revoke all on public.reach_ai_financial_evidence from public, anon, authenticated, service_role;
revoke all on sequence public.reach_ai_financial_evidence_id_seq from public, anon, authenticated, service_role;
-- The backend must use the locked RPCs; it cannot erase or edit the ledger or limits.
revoke insert, update, delete, truncate, references, trigger on public.reach_ai_budget_reservations, public.reach_ai_settings from public, anon, authenticated, service_role;

create or replace function public.reserve_reach_ai_budget(p_generation_id uuid, p_estimated_micros bigint, p_estimated_tokens integer)
returns uuid language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare cfg public.reach_ai_settings; cumulative numeric; day_tokens numeric; day_requests bigint; rid uuid;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Acces exclusiv backend.' using errcode='42501'; end if;
  if p_generation_id is null or p_estimated_micros is null or p_estimated_tokens is null or p_estimated_micros <= 0 or p_estimated_tokens <= 0 then raise exception 'Parametri de buget invalizi.' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_ai_budget'));
  select * into cfg from public.reach_ai_settings where id=true for update;
  if not found or not cfg.enabled then raise exception 'Controlul financiar este dezactivat.' using errcode='P7504'; end if;
  if exists (select 1 from public.reach_ai_budget_reservations where status='unknown_cost') then raise exception 'Cost necunoscut: este necesară verificarea și reconcilierea.' using errcode='P7502'; end if;
  if exists (select 1 from public.reach_ai_budget_reservations where status='reserved') then raise exception 'O generare sau rezervare incertă este deja în curs.' using errcode='P7501'; end if;
  perform 1 from public.reach_ai_generations where id=p_generation_id and status='draft';
  if not found then raise exception 'Draft invalid pentru rezervare.' using errcode='22023'; end if;
  select coalesce(sum(coalesce(actual_micros,estimated_micros)),0) into cumulative from public.reach_ai_budget_reservations where status in ('reserved','reconciled','unknown_cost');
  select coalesce(sum(greatest(estimated_tokens,coalesce(actual_tokens,0))),0),count(*) into day_tokens,day_requests from public.reach_ai_budget_reservations where created_at>=date_trunc('day',now()) and status in ('reserved','reconciled','unknown_cost');
  if cumulative+p_estimated_micros>cfg.total_budget_micros or day_tokens+p_estimated_tokens>cfg.daily_token_limit or day_requests>=cfg.daily_request_limit then raise exception 'Limita financiară sau zilnică este atinsă.' using errcode='P7503'; end if;
  insert into public.reach_ai_budget_reservations(generation_id,status,estimated_micros,estimated_tokens) values(p_generation_id,'reserved',p_estimated_micros,p_estimated_tokens) returning id into rid;
  return rid;
end $$;

create or replace function public.reconcile_reach_ai_budget(p_reservation_id uuid, p_actual_micros bigint, p_actual_tokens integer, p_cost_known boolean)
returns void language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare reservation public.reach_ai_budget_reservations;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Acces exclusiv backend.' using errcode='42501'; end if;
  if p_reservation_id is null or p_cost_known is null or (p_cost_known and (p_actual_micros is null or p_actual_tokens is null or p_actual_micros<0 or p_actual_tokens<0)) or (not p_cost_known and (p_actual_micros is not null or p_actual_tokens is not null)) then raise exception 'Parametri de reconciliere invalizi.' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_ai_budget'));
  select * into reservation from public.reach_ai_budget_reservations where id=p_reservation_id and status='reserved' for update;
  if not found then raise exception 'Rezervare inexistentă sau deja reconciliată.' using errcode='P0002'; end if;
  if p_cost_known and (p_actual_micros>reservation.estimated_micros or p_actual_tokens>reservation.estimated_tokens) then
    insert into public.reach_ai_financial_evidence(reservation_id,kind,verified_micros,verified_tokens) values(p_reservation_id,'overrun',p_actual_micros,p_actual_tokens);
    update public.reach_ai_budget_reservations set status='unknown_cost',reconciled_at=now(),reconciled_by=null where id=p_reservation_id;
  elsif not p_cost_known then
    update public.reach_ai_budget_reservations set status='unknown_cost',reconciled_at=now(),reconciled_by=null where id=p_reservation_id;
  else
    update public.reach_ai_budget_reservations set status='reconciled',actual_micros=p_actual_micros,actual_tokens=p_actual_tokens,reconciled_at=now(),reconciled_by=null where id=p_reservation_id;
  end if;
end $$;

-- Operator/backend must verify the reference and usage with OpenAI separately.
-- This RPC cannot cryptographically verify an external reference. It never credits
-- back the original reservation or any previously observed overrun.
create function public.recover_reach_ai_budget(p_reservation_id uuid, p_verified_micros bigint, p_verified_tokens integer, p_evidence_ref text)
returns void language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare reservation public.reach_ai_budget_reservations; observed_micros bigint; observed_tokens integer;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Acces exclusiv backend.' using errcode='42501'; end if;
  if p_reservation_id is null or p_verified_micros is null or p_verified_micros<0 or p_verified_tokens is null or p_verified_tokens<0 or p_evidence_ref is null or p_evidence_ref !~ '^(resp_[A-Za-z0-9_-]{8,180}|openai-usage:[A-Za-z0-9._:-]{8,180})$' then raise exception 'Dovada consumului verificat este obligatorie.' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_ai_budget'));
  select * into reservation from public.reach_ai_budget_reservations where id=p_reservation_id and status in ('reserved','unknown_cost') for update;
  if not found then raise exception 'Rezervare inexistentă sau deja reconciliată.' using errcode='P0002'; end if;
  select coalesce(max(verified_micros),0),coalesce(max(verified_tokens),0) into observed_micros,observed_tokens from public.reach_ai_financial_evidence where reservation_id=p_reservation_id and kind='overrun';
  insert into public.reach_ai_financial_evidence(reservation_id,kind,verified_micros,verified_tokens,evidence_ref) values(p_reservation_id,'verified_recovery',p_verified_micros,p_verified_tokens,p_evidence_ref);
  update public.reach_ai_budget_reservations set status='reconciled',actual_micros=greatest(reservation.estimated_micros,observed_micros,p_verified_micros),actual_tokens=greatest(reservation.estimated_tokens,observed_tokens,p_verified_tokens),reconciled_at=now(),reconciled_by=null where id=p_reservation_id;
end $$;

create function public.reach_ai_financial_status() returns text language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare cfg public.reach_ai_settings; cumulative numeric; day_tokens numeric; day_requests bigint;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Acces exclusiv backend.' using errcode='42501'; end if;
  select * into cfg from public.reach_ai_settings where id=true;
  if not found or not cfg.enabled then return 'disabled'; end if;
  if exists(select 1 from public.reach_ai_budget_reservations where status='unknown_cost') then return 'unknown_cost'; end if;
  if exists(select 1 from public.reach_ai_budget_reservations where status='reserved') then return 'in_progress'; end if;
  select coalesce(sum(coalesce(actual_micros,estimated_micros)),0) into cumulative from public.reach_ai_budget_reservations where status in ('reserved','reconciled','unknown_cost');
  if cumulative>=cfg.total_budget_micros then return 'budget_exhausted'; end if;
  select coalesce(sum(greatest(estimated_tokens,coalesce(actual_tokens,0))),0),count(*) into day_tokens,day_requests from public.reach_ai_budget_reservations where created_at>=date_trunc('day',now()) and status in ('reserved','reconciled','unknown_cost');
  if day_tokens>=cfg.daily_token_limit or day_requests>=cfg.daily_request_limit then return 'daily_limit'; end if;
  return 'ready';
end $$;

revoke all on function public.reserve_reach_ai_budget(uuid,bigint,integer), public.reconcile_reach_ai_budget(uuid,bigint,integer,boolean), public.recover_reach_ai_budget(uuid,bigint,integer,text), public.reach_ai_financial_status() from public, anon, authenticated;
grant execute on function public.reserve_reach_ai_budget(uuid,bigint,integer), public.reconcile_reach_ai_budget(uuid,bigint,integer,boolean), public.recover_reach_ai_budget(uuid,bigint,integer,text), public.reach_ai_financial_status() to service_role;
