-- Local-only preparation. Apply remotely only after explicit approval.
-- 033–035 are reserved by the existing Creative Studio branch.
create table public.reach_draft_state (
  generation_id uuid primary key references public.reach_ai_generations(id) on delete restrict,
  title text check (title is null or char_length(title) between 2 and 200),
  state text not null default 'active' check (state in ('active','archived','deleted')),
  updated_at timestamptz not null default now(),
  updated_by uuid not null references auth.users(id)
);
alter table public.reach_draft_state enable row level security;
revoke all on public.reach_draft_state from public, anon, authenticated;
create policy "Admins read draft state" on public.reach_draft_state for select to authenticated using (public.is_cibero_admin());
grant select on public.reach_draft_state to authenticated;

create function public.manage_reach_generation(p_id uuid, p_action text, p_title text default null)
returns void language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare current_state text;
begin
  if public.is_cibero_admin() is distinct from true or auth.uid() is null then raise exception 'Acces interzis' using errcode='42501'; end if;
  if p_id is null or p_action is null or p_action not in ('archive','restore','delete','rename') then raise exception 'Parametri invalizi' using errcode='22023'; end if;
  if p_action='rename' and (p_title is null or char_length(trim(p_title)) not between 2 and 200) then raise exception 'Titlu invalid' using errcode='22023'; end if;
  if p_action<>'rename' and p_title is not null then raise exception 'Parametri invalizi' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('reach_ai_budget'));
  if not exists(select 1 from public.reach_ai_generations where id=p_id and status='draft' and jsonb_typeof(output->'content')='string' and length(trim(output->>'content'))>0) then raise exception 'Draft indisponibil' using errcode='P0002'; end if;
  if exists(select 1 from public.reach_ai_budget_reservations where generation_id=p_id and status in ('reserved','unknown_cost')) then raise exception 'Generare activă sau cost necunoscut' using errcode='P7501'; end if;
  select state into current_state from public.reach_draft_state where generation_id=p_id for update;
  if current_state='deleted' then raise exception 'Draft indisponibil' using errcode='P0002'; end if;
  insert into public.reach_draft_state(generation_id,title,state,updated_by)
    values(p_id,case when p_action='rename' then trim(p_title) else null end,case p_action when 'archive' then 'archived' when 'delete' then 'deleted' else 'active' end,auth.uid())
    on conflict(generation_id) do update set title=case when p_action='rename' then trim(p_title) else reach_draft_state.title end,
      state=case p_action when 'archive' then 'archived' when 'restore' then 'active' when 'delete' then 'deleted' else reach_draft_state.state end,
      updated_at=now(),updated_by=auth.uid();
  insert into public.reach_audit_logs(actor_id,action,entity_type,entity_id,details) values(auth.uid(),p_action,'reach_ai_generation',p_id,jsonb_build_object('source','draft_management'));
end $$;
revoke all on function public.manage_reach_generation(uuid,text,text) from public,anon;
grant execute on function public.manage_reach_generation(uuid,text,text) to authenticated;
-- A restrictive SELECT policy also protects older deployment clients.
create function public.reach_draft_is_visible(p_id uuid) returns boolean language sql stable security definer set search_path=pg_catalog,public as $$
 select not exists(select 1 from public.reach_draft_state where generation_id=p_id and state='deleted');
$$;
revoke all on function public.reach_draft_is_visible(uuid) from public,anon;
grant execute on function public.reach_draft_is_visible(uuid) to authenticated;
create policy "Hide deleted generations" on public.reach_ai_generations as restrictive for select to authenticated using (public.reach_draft_is_visible(id));
create function public.reach_guard_deleted_generation() returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if not pg_try_advisory_xact_lock(hashtext('reach_ai_budget')) then
   raise exception 'Draftul este folosit de o altă operație. Încearcă din nou.' using errcode='40001';
 end if;
 if exists(select 1 from public.reach_draft_state where generation_id=old.id and state='deleted') then raise exception 'Draft indisponibil' using errcode='P0002'; end if;
 return new;
end $$;
create trigger reach_guard_deleted_generation before update on public.reach_ai_generations for each row execute function public.reach_guard_deleted_generation();
create function public.duplicate_reach_generation(p_id uuid) returns uuid
language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare src public.reach_ai_generations; new_id uuid;
begin
 if public.is_cibero_admin() is distinct from true or auth.uid() is null then raise exception 'Acces interzis' using errcode='42501'; end if;
 if p_id is null then raise exception 'Parametru invalid' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtext('reach_ai_budget'));
 select * into src from public.reach_ai_generations where id=p_id and status='draft' and jsonb_typeof(output->'content')='string' and length(trim(output->>'content'))>0;
 if not found or exists(select 1 from public.reach_draft_state where generation_id=p_id and state='deleted') or exists(select 1 from public.reach_ai_budget_reservations where generation_id=p_id and status in ('reserved','unknown_cost')) then raise exception 'Draft indisponibil' using errcode='P0002'; end if;
 insert into public.reach_ai_generations(task_type,status,input_summary,model,usage,created_by,output)
 values(src.task_type,'draft',src.input_summary,'manual-copy','{}'::jsonb,auth.uid(),jsonb_build_object('content',src.output->'content','summary',src.output->'summary','selection',src.output->'selection','sessionId',src.output->'sessionId','provider','manual_copy','copiedFrom',p_id)) returning id into new_id;
 insert into public.reach_audit_logs(actor_id,action,entity_type,entity_id,details) values(auth.uid(),'duplicate','reach_ai_generation',new_id,jsonb_build_object('source_generation',p_id));
 return new_id;
end $$;
revoke all on function public.duplicate_reach_generation(uuid) from public,anon;
grant execute on function public.duplicate_reach_generation(uuid) to authenticated;
