-- CibeRO Reach foundation. This migration is additive and must be applied through
-- the normal Supabase migration workflow, never directly against production.

create table if not exists public.reach_communities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 160),
  url text not null check (char_length(url) between 8 and 2048),
  platform text not null check (char_length(platform) between 2 and 80),
  description text check (description is null or char_length(description) <= 5000),
  city_region text check (city_region is null or char_length(city_region) <= 160),
  language text check (language is null or char_length(language) <= 40),
  category text check (category is null or char_length(category) <= 100),
  target_audience text check (target_audience is null or char_length(target_audience) <= 1000),
  member_count integer check (member_count is null or member_count >= 0),
  relevance_score smallint not null default 0 check (relevance_score between 0 and 100),
  community_rules text check (community_rules is null or char_length(community_rules) <= 5000),
  promotion_permission boolean,
  distribution_method text not null default 'manual'
    check (distribution_method in ('manual', 'official_api', 'unavailable')),
  status text not null default 'discovered'
    check (status in ('discovered', 'pending_review', 'approved', 'rejected', 'paused')),
  last_distributed_at timestamptz,
  minimum_post_interval_hours integer not null default 168 check (minimum_post_interval_hours between 1 and 8760),
  notes text check (notes is null or char_length(notes) <= 5000),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reach_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 200),
  objective text check (objective is null or char_length(objective) <= 1000),
  target_audience text check (target_audience is null or char_length(target_audience) <= 1000),
  primary_text text check (primary_text is null or char_length(primary_text) <= 10000),
  text_ro text check (text_ro is null or char_length(text_ro) <= 10000),
  text_en text check (text_en is null or char_length(text_en) <= 10000),
  platforms jsonb not null default '[]'::jsonb check (jsonb_typeof(platforms) = 'array'),
  community_ids jsonb not null default '[]'::jsonb check (jsonb_typeof(community_ids) = 'array'),
  publish_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'pending_approval', 'approved', 'scheduled', 'active', 'paused', 'completed', 'cancelled')),
  approval_status text not null default 'not_requested' check (approval_status in ('not_requested', 'pending', 'approved', 'rejected')),
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reach_content (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 200),
  content_type text not null check (content_type in ('text', 'image', 'video', 'document')),
  body text check (body is null or char_length(body) <= 20000),
  storage_path text unique check (storage_path is null or char_length(storage_path) <= 1024),
  tags text[] not null default '{}',
  category text check (category is null or char_length(category) <= 100),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((content_type = 'text' and body is not null) or (content_type <> 'text' and storage_path is not null))
);

create table if not exists public.reach_distribution_jobs (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.reach_campaigns(id) on delete set null,
  community_id uuid references public.reach_communities(id) on delete set null,
  content_id uuid references public.reach_content(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'pending_approval', 'approved', 'scheduled', 'published', 'failed', 'cancelled')),
  scheduled_for timestamptz,
  published_at timestamptz,
  distribution_method text not null default 'manual' check (distribution_method in ('manual', 'official_api')),
  external_reference text check (external_reference is null or char_length(external_reference) <= 512),
  failure_reason text check (failure_reason is null or char_length(failure_reason) <= 2000),
  manual_confirmation_at timestamptz,
  manual_confirmation_by uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not (distribution_method = 'official_api' and status = 'published'))
);

create table if not exists public.reach_tracking_events (
  id uuid primary key default gen_random_uuid(),
  occurred_at timestamptz not null default now(),
  event_type text not null check (event_type in ('landing', 'form_started', 'lead_submitted', 'conversion')),
  campaign_id uuid references public.reach_campaigns(id) on delete set null,
  community_id uuid references public.reach_communities(id) on delete set null,
  distribution_job_id uuid references public.reach_distribution_jobs(id) on delete set null,
  channel text check (channel is null or char_length(channel) <= 100),
  utm_source text check (utm_source is null or char_length(utm_source) <= 160),
  utm_medium text check (utm_medium is null or char_length(utm_medium) <= 160),
  utm_campaign text check (utm_campaign is null or char_length(utm_campaign) <= 160),
  external_lead_reference text check (external_lead_reference is null or char_length(external_lead_reference) <= 255),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object')
);

create table if not exists public.reach_audit_logs (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (char_length(action) between 2 and 100),
  entity_type text not null check (char_length(entity_type) between 2 and 100),
  entity_id uuid,
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object')
);

create index if not exists reach_communities_status_idx on public.reach_communities(status, relevance_score desc);
create index if not exists reach_campaigns_status_idx on public.reach_campaigns(status, publish_at);
create index if not exists reach_distribution_jobs_queue_idx on public.reach_distribution_jobs(status, scheduled_for);
create index if not exists reach_tracking_events_campaign_idx on public.reach_tracking_events(campaign_id, occurred_at desc);
create index if not exists reach_audit_logs_entity_idx on public.reach_audit_logs(entity_type, entity_id, occurred_at desc);

do $$ begin
  create trigger reach_communities_set_updated_at before update on public.reach_communities for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;
do $$ begin
  create trigger reach_campaigns_set_updated_at before update on public.reach_campaigns for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;
do $$ begin
  create trigger reach_content_set_updated_at before update on public.reach_content for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;
do $$ begin
  create trigger reach_distribution_jobs_set_updated_at before update on public.reach_distribution_jobs for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

alter table public.reach_communities enable row level security;
alter table public.reach_campaigns enable row level security;
alter table public.reach_content enable row level security;
alter table public.reach_distribution_jobs enable row level security;
alter table public.reach_tracking_events enable row level security;
alter table public.reach_audit_logs enable row level security;
revoke all on public.reach_communities, public.reach_campaigns, public.reach_content, public.reach_distribution_jobs, public.reach_tracking_events, public.reach_audit_logs from anon, authenticated;
grant select, insert, update, delete on public.reach_communities, public.reach_campaigns, public.reach_content, public.reach_distribution_jobs to authenticated;
grant select on public.reach_tracking_events, public.reach_audit_logs to authenticated;
grant usage, select on sequence public.reach_audit_logs_id_seq to authenticated;

create policy "CibeRO admins manage Reach communities" on public.reach_communities for all to authenticated using (public.is_cibero_admin()) with check (public.is_cibero_admin());
create policy "CibeRO admins manage Reach campaigns" on public.reach_campaigns for all to authenticated using (public.is_cibero_admin()) with check (public.is_cibero_admin());
create policy "CibeRO admins manage Reach content" on public.reach_content for all to authenticated using (public.is_cibero_admin()) with check (public.is_cibero_admin());
create policy "CibeRO admins manage Reach distribution jobs" on public.reach_distribution_jobs for all to authenticated using (public.is_cibero_admin()) with check (public.is_cibero_admin());
create policy "CibeRO admins read Reach tracking" on public.reach_tracking_events for select to authenticated using (public.is_cibero_admin());
create policy "CibeRO admins read Reach audit logs" on public.reach_audit_logs for select to authenticated using (public.is_cibero_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reach-media', 'reach-media', false, 52428800, array['image/jpeg','image/png','image/webp','video/mp4','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "CibeRO admins access Reach media" on storage.objects for all to authenticated
using (bucket_id = 'reach-media' and public.is_cibero_admin()) with check (bucket_id = 'reach-media' and public.is_cibero_admin());

comment on table public.reach_tracking_events is 'Attribution events only. Do not store names, email addresses, phone numbers, IP addresses, or raw user agents.';
comment on table public.reach_distribution_jobs is 'No platform publishing is performed by this table. Official provider integrations must be added separately.';
