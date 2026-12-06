-- Prepared locally only. Do not apply remotely without explicit approval.
create table if not exists public.reach_ai_settings (
 id boolean primary key default true check (id), enabled boolean not null default false,
 daily_request_limit integer not null default 20 check (daily_request_limit between 0 and 1000),
 daily_token_limit integer not null default 50000 check (daily_token_limit between 0 and 10000000),
 experimental_budget_micros bigint not null default 5000000 check (experimental_budget_micros between 0 and 5000000),
 updated_at timestamptz not null default now(), updated_by uuid references auth.users(id) on delete set null
);
create table if not exists public.reach_ai_budget_reservations (
 id uuid primary key default gen_random_uuid(), generation_id uuid references public.reach_ai_generations(id) on delete set null,
 status text not null check (status in ('reserved','reconciled','released')), estimated_micros bigint not null check (estimated_micros >= 0),
 actual_micros bigint, estimated_tokens integer not null check (estimated_tokens >= 0), actual_tokens integer,
 created_at timestamptz not null default now(), reconciled_at timestamptz
);
alter table public.reach_ai_settings enable row level security;
alter table public.reach_ai_budget_reservations enable row level security;
create policy "CibeRO admins manage Reach AI settings" on public.reach_ai_settings for all to authenticated using (public.is_cibero_admin()) with check (public.is_cibero_admin());
create policy "CibeRO admins read Reach AI budget" on public.reach_ai_budget_reservations for select to authenticated using (public.is_cibero_admin());
create or replace function public.reserve_reach_ai_budget(p_estimated_micros bigint, p_estimated_tokens integer)
returns uuid language plpgsql security definer set search_path = public as $$
declare cfg public.reach_ai_settings; used_micros bigint; used_tokens bigint; used_requests integer; reservation_id uuid;
begin
 if not public.is_cibero_admin() then raise exception 'Acces interzis.' using errcode = '42501'; end if;
 perform pg_advisory_xact_lock(hashtext('reach_ai_budget'));
 select * into cfg from public.reach_ai_settings where id = true for update;
 if not found or not cfg.enabled then raise exception 'AI live este dezactivat.' using errcode = '42501'; end if;
 select coalesce(sum(coalesce(actual_micros, estimated_micros)),0), coalesce(sum(coalesce(actual_tokens, estimated_tokens)),0), count(*) into used_micros, used_tokens, used_requests from public.reach_ai_budget_reservations where created_at >= date_trunc('day', now()) and status in ('reserved','reconciled');
 if used_requests >= cfg.daily_request_limit or used_tokens + p_estimated_tokens > cfg.daily_token_limit or used_micros + p_estimated_micros > cfg.experimental_budget_micros then raise exception 'Bugetul AI nu permite această cerere.' using errcode = '22023'; end if;
 insert into public.reach_ai_budget_reservations(status,estimated_micros,estimated_tokens) values ('reserved',p_estimated_micros,p_estimated_tokens) returning id into reservation_id;
 return reservation_id;
end $$;
insert into public.reach_ai_settings(id) values (true) on conflict do nothing;
