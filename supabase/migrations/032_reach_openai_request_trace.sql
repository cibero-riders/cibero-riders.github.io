-- Local preparation only. Remote application requires separate approval.
-- The reservation UUID is also the X-Client-Request-Id for the billable call.
create table public.reach_ai_request_traces (
  reservation_id uuid primary key references public.reach_ai_budget_reservations(id),
  provider_request_id text check (provider_request_id ~ '^req_[A-Za-z0-9_-]{1,200}$'),
  provider_response_id text check (provider_response_id ~ '^resp_[A-Za-z0-9_-]{1,200}$'),
  created_at timestamptz not null default now()
);
alter table public.reach_ai_request_traces enable row level security;
revoke all on public.reach_ai_request_traces from public, anon, authenticated, service_role;

create function public.record_reach_ai_request_trace(p_reservation_id uuid, p_request_id text, p_response_id text)
returns void language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare existing public.reach_ai_request_traces;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'Backend only' using errcode='42501'; end if;
  if p_reservation_id is null or (p_request_id is not null and p_request_id !~ '^req_[A-Za-z0-9_-]{1,200}$') or
     (p_response_id is not null and p_response_id !~ '^resp_[A-Za-z0-9_-]{1,200}$') then
    raise exception 'Invalid trace identifier' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('reach_ai_budget'));
  perform 1 from public.reach_ai_budget_reservations where id=p_reservation_id and status='reserved' for update;
  if not found then raise exception 'Reservation not active' using errcode='P0002'; end if;
  insert into public.reach_ai_request_traces(reservation_id) values(p_reservation_id) on conflict do nothing;
  select * into existing from public.reach_ai_request_traces where reservation_id=p_reservation_id for update;
  if (existing.provider_request_id is not null and p_request_id is not null and existing.provider_request_id <> p_request_id) or
     (existing.provider_response_id is not null and p_response_id is not null and existing.provider_response_id <> p_response_id) then
    raise exception 'Trace identifier cannot be replaced' using errcode='22023';
  end if;
  update public.reach_ai_request_traces set provider_request_id=coalesce(existing.provider_request_id,p_request_id),
    provider_response_id=coalesce(existing.provider_response_id,p_response_id) where reservation_id=p_reservation_id;
end $$;
revoke all on function public.record_reach_ai_request_trace(uuid,text,text) from public, anon, authenticated;
grant execute on function public.record_reach_ai_request_trace(uuid,text,text) to service_role;
