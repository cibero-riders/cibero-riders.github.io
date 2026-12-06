create table public.admin_users (user_id uuid primary key references auth.users(id), display_name text, role text not null, is_active boolean not null default true);
alter table public.admin_users enable row level security;
grant select on public.admin_users to authenticated;
create policy "users read own role" on public.admin_users for select to authenticated using (user_id = auth.uid());
create function public.is_cibero_admin() returns boolean language sql stable security definer set search_path=public as $$
  select exists (select 1 from public.admin_users where user_id=auth.uid() and role='admin' and is_active);
$$;
