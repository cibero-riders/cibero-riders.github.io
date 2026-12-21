-- Phase 2: Reach discovery history, deterministic URL de-duplication and audit.
alter table public.reach_communities add column if not exists normalized_url text;
alter table public.reach_communities add column if not exists discovery_source text not null default 'manual';
alter table public.reach_communities add column if not exists discovery_metadata jsonb not null default '{}'::jsonb;
alter table public.reach_communities add column if not exists archived_at timestamptz;
alter table public.reach_communities add column if not exists archived_by uuid references auth.users(id) on delete set null;
alter table public.reach_communities add column if not exists relevance_component smallint check (relevance_component between 0 and 100);
alter table public.reach_communities add column if not exists audience_component smallint check (audience_component between 0 and 100);
alter table public.reach_communities add column if not exists activity_component smallint check (activity_component between 0 and 100);
alter table public.reach_communities add column if not exists score_confidence smallint not null default 0 check (score_confidence between 0 and 100);
create unique index if not exists reach_communities_normalized_url_key on public.reach_communities(normalized_url) where normalized_url is not null;

create table if not exists public.reach_discovery_searches (
 id uuid primary key default gen_random_uuid(), provider text not null check (provider in ('brave')), query text not null check (char_length(query) <= 2000), parameters jsonb not null default '{}'::jsonb, dry_run boolean not null default true, status text not null check (status in ('completed','failed','blocked')), api_requests integer not null default 0 check (api_requests >= 0), result_count integer not null default 0 check (result_count >= 0), error_message text check (error_message is null or char_length(error_message) <= 2000), created_by uuid not null references auth.users(id) on delete restrict, created_at timestamptz not null default now());
create table if not exists public.reach_discovery_results (
 id uuid primary key default gen_random_uuid(), search_id uuid not null references public.reach_discovery_searches(id) on delete cascade, title text not null, url text not null, description text not null default '', source text not null default 'brave', proposed_score smallint not null check (proposed_score between 0 and 100), confidence smallint not null check (confidence between 0 and 100), priority text not null check (priority in ('high','medium','low')), imported_community_id uuid references public.reach_communities(id) on delete set null, created_at timestamptz not null default now());
create index if not exists reach_discovery_searches_created_idx on public.reach_discovery_searches(created_at desc);
create index if not exists reach_discovery_results_search_idx on public.reach_discovery_results(search_id);
alter table public.reach_discovery_searches enable row level security; alter table public.reach_discovery_results enable row level security;
revoke all on public.reach_discovery_searches, public.reach_discovery_results from anon, authenticated;
grant select, insert on public.reach_discovery_searches, public.reach_discovery_results to authenticated;
create policy "CibeRO admins use Reach discovery searches" on public.reach_discovery_searches for all to authenticated using (public.is_cibero_admin()) with check (public.is_cibero_admin());
create policy "CibeRO admins use Reach discovery results" on public.reach_discovery_results for all to authenticated using (public.is_cibero_admin()) with check (public.is_cibero_admin());

create or replace function public.reach_audit_row() returns trigger language plpgsql security definer set search_path = public as $$
declare v_id uuid; begin v_id := coalesce(new.id, old.id); insert into public.reach_audit_logs(actor_id, action, entity_type, entity_id, details) values (auth.uid(), lower(tg_op), tg_table_name, v_id, jsonb_build_object('source', coalesce(current_setting('request.headers', true)::jsonb->>'x-reach-source','database'))); return coalesce(new, old); end $$;
create or replace function public.reach_assign_actor() returns trigger language plpgsql set search_path = public as $$ begin if tg_op = 'INSERT' then new.created_by := coalesce(new.created_by, auth.uid()); end if; new.updated_by := auth.uid(); return new; end $$;
do $$ declare t text; begin foreach t in array array['reach_communities','reach_campaigns','reach_content','reach_distribution_jobs'] loop execute format('drop trigger if exists reach_%s_audit on public.%I',t,t); execute format('drop trigger if exists reach_%s_actor on public.%I',t,t); execute format('create trigger reach_%s_actor before insert or update on public.%I for each row execute function public.reach_assign_actor()',t,t); execute format('create trigger reach_%s_audit after insert or update or delete on public.%I for each row execute function public.reach_audit_row()',t,t); end loop; end $$;
comment on table public.reach_discovery_results is 'Only provider result metadata. Never store member/person data or scrape private communities.';
