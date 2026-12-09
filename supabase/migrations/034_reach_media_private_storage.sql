-- MEDIA-001 local preparation only. Requires separate remote migration approval.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('reach-studio-private', 'reach-studio-private', false, 10485760, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
do $$ begin
  if not exists (select 1 from storage.buckets where id='reach-studio-private' and public=false and file_size_limit=10485760 and allowed_mime_types=array['image/png','image/jpeg','image/webp']) then
    raise exception 'Studio bucket configuration is inconsistent';
  end if;
end $$;
-- No authenticated or anonymous object policies are added: only the server
-- may write/read objects after checking the active administrator session.
create table public.reach_media_sessions (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null unique,
  created_by uuid not null references auth.users(id),
  draft_id uuid references public.reach_ai_generations(id),
  mode text not null check(mode in ('simulated','live')),
  status text not null check(status in ('processing','completed','partial','failed')),
  configuration jsonb not null check(jsonb_typeof(configuration)='object' and length(configuration::text)<=40000),
  financial_job_id uuid references public.reach_media_jobs(id),
  created_at timestamptz not null default now(),
  check(mode <> 'live' or financial_job_id is not null)
);
create table public.reach_media_assets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.reach_media_sessions(id),
  variant_index smallint not null check(variant_index between 1 and 5),
  storage_path text not null unique check(storage_path ~ '^[0-9a-f-]{36}/[1-5]\.png$'),
  width integer not null check(width between 1 and 4096),
  height integer not null check(height between 1 and 4096),
  created_at timestamptz not null default now(),
  unique(session_id,variant_index)
);
alter table public.reach_media_sessions enable row level security;
alter table public.reach_media_assets enable row level security;
revoke all on public.reach_media_sessions, public.reach_media_assets from public, anon, authenticated, service_role;
grant select on public.reach_media_sessions, public.reach_media_assets to authenticated;
grant select, insert, update on public.reach_media_sessions, public.reach_media_assets to service_role;
create policy "media sessions admin read" on public.reach_media_sessions for select to authenticated using(public.is_cibero_admin() is true);
create policy "media assets admin read" on public.reach_media_assets for select to authenticated using(public.is_cibero_admin() is true);
-- References are stored privately and are immutable after upload.
create table public.reach_media_references (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id),
  storage_path text not null unique check(storage_path ~ '^references/[0-9a-f-]{36}\.png$'),
  width integer not null check(width between 1 and 4096),
  height integer not null check(height between 1 and 4096),
  created_at timestamptz not null default now()
);
alter table public.reach_media_references enable row level security;
revoke all on public.reach_media_references from public, anon, authenticated, service_role;
grant select on public.reach_media_references to authenticated;
grant select, insert on public.reach_media_references to service_role;
create policy "media references admin read" on public.reach_media_references for select to authenticated using(public.is_cibero_admin() is true);
