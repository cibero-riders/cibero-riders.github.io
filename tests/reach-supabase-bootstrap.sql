create table public.admin_users (user_id uuid primary key references auth.users(id), display_name text, role text not null, is_active boolean not null default true);
alter table public.admin_users enable row level security;
grant select on public.admin_users to authenticated;
create policy "users read own role" on public.admin_users for select to authenticated using (user_id = auth.uid());
create function public.is_cibero_admin() returns boolean language sql stable security definer set search_path=public as $$
  select exists (select 1 from public.admin_users where user_id=auth.uid() and role='admin' and is_active);
$$;
-- Test-only minimal campaign fixture; production uses migration 026.
create table public.reach_campaigns (id uuid primary key default gen_random_uuid(), title text not null);
alter table public.reach_campaigns enable row level security;
grant select on public.reach_campaigns to authenticated;
grant all on public.reach_campaigns to service_role;
create policy "test admins read campaigns" on public.reach_campaigns for select to authenticated using(public.is_cibero_admin());
-- Minimal existing 026 content/bucket fixture, with the same admin-only boundary.
create table public.reach_content (id uuid primary key default gen_random_uuid(),title text not null,content_type text not null,body text,storage_path text unique,tags text[] not null default '{}',category text,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
alter table public.reach_content enable row level security;
grant select,insert,update,delete on public.reach_content to authenticated;
create policy "test admins manage content" on public.reach_content for all to authenticated using(public.is_cibero_admin()) with check(public.is_cibero_admin());
insert into storage.buckets(id,name,public) values('reach-media','reach-media',false);
create policy "test admins access media" on storage.objects for all to authenticated using(bucket_id='reach-media' and public.is_cibero_admin()) with check(bucket_id='reach-media' and public.is_cibero_admin());
