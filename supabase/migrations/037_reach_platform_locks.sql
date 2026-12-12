-- Prepared for isolated validation only. Do not apply remotely without separate authorization.
-- Uses the existing generation JSON; no new storage table or column.
create or replace function public.reach_platform_block(p_content text,p_platform text,p_platforms jsonb)
returns text language plpgsql immutable set search_path=pg_catalog as $$
declare blocks text[]; names text[]; idx integer; n integer;
begin
 if p_content is null or length(p_content)>6000 or p_platform is null or jsonb_typeof(p_platforms) is distinct from 'array' then raise exception 'Conținut invalid' using errcode='22023'; end if;
 select array_agg(v order by ord) into names from jsonb_array_elements_text(p_platforms) with ordinality as x(v,ord);
 n=coalesce(cardinality(names),0);
 if n<1 or n>4 or exists(select 1 from unnest(names) x where x not in ('Facebook','Instagram','TikTok','YouTube')) or (select count(distinct x) from unnest(names) x)<>n then raise exception 'Platforme invalide' using errcode='22023'; end if;
 blocks=string_to_array(p_content,E'\n\n---\n\n');if cardinality(blocks)<>n then raise exception 'Structură ambiguă' using errcode='22023'; end if;
 for idx in 1..n loop if left(blocks[idx],length(names[idx])+2)<>names[idx]||E'\n\n' then raise exception 'Structură invalidă' using errcode='22023'; end if; end loop;
 idx=array_position(names,p_platform);if idx is null then raise exception 'Platformă inexistentă' using errcode='22023'; end if;
 return blocks[idx];
end $$;
revoke all on function public.reach_platform_block(text,text,jsonb) from public,anon,authenticated;

create or replace function public.reach_guard_platform_locks()
returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
declare locks jsonb; platform text;
begin
 locks=old.output->'platformLocks';
 if locks is distinct from new.output->'platformLocks' and current_setting('reach.platform_lock_operation',true) is distinct from 'authorized' then raise exception 'Blocările pot fi modificate doar prin operația autorizată' using errcode='42501'; end if;
 if locks is null then return new; end if;
 if jsonb_typeof(locks) is distinct from 'array' or jsonb_array_length(locks)>4 then raise exception 'Blocări invalide' using errcode='22023'; end if;
 if jsonb_array_length(locks)=0 then return new; end if;
 if old.output->'selection'->'platforms' is distinct from new.output->'selection'->'platforms' then raise exception 'Platformele blocate nu pot fi modificate' using errcode='42501'; end if;
 for platform in select jsonb_array_elements_text(locks) loop
  if public.reach_platform_block(old.output->>'content',platform,old.output->'selection'->'platforms') is distinct from public.reach_platform_block(new.output->>'content',platform,new.output->'selection'->'platforms') then raise exception 'Platformă aprobată blocată' using errcode='42501'; end if;
 end loop;
 return new;
end $$;
revoke all on function public.reach_guard_platform_locks() from public,anon,authenticated;
drop trigger if exists reach_guard_platform_locks on public.reach_ai_generations;
create trigger reach_guard_platform_locks before update on public.reach_ai_generations for each row execute function public.reach_guard_platform_locks();

create or replace function public.set_reach_platform_lock(p_id uuid,p_platform text,p_locked boolean)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare row_data public.reach_ai_generations; locks jsonb; updated_locks jsonb;
begin
 if public.is_cibero_admin() is distinct from true or auth.uid() is null then raise exception 'Acces interzis' using errcode='42501'; end if;
 if p_id is null or p_locked is null or p_platform not in ('Facebook','Instagram','TikTok','YouTube') or p_platform is null then raise exception 'Parametri invalizi' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtext('reach_ai_budget'));
 select * into row_data from public.reach_ai_generations where id=p_id and status='draft' for update;
 if not found or exists(select 1 from public.reach_ai_budget_reservations where generation_id=p_id and status in ('reserved','unknown_cost')) then raise exception 'Draft indisponibil' using errcode='P0002'; end if;
 perform public.reach_platform_block(row_data.output->>'content',p_platform,row_data.output->'selection'->'platforms');
 locks=coalesce(row_data.output->'platformLocks','[]'::jsonb);
 if jsonb_typeof(locks) is distinct from 'array' or jsonb_array_length(locks)>4 or exists(select 1 from jsonb_array_elements(locks) x where jsonb_typeof(x)<>'string' or x#>>'{}' not in ('Facebook','Instagram','TikTok','YouTube')) then raise exception 'Blocări invalide' using errcode='22023'; end if;
 if p_locked then if locks ? p_platform then return locks; end if;updated_locks=locks||to_jsonb(p_platform);
 else select coalesce(jsonb_agg(v),'[]'::jsonb) into updated_locks from jsonb_array_elements(locks) v where v#>>'{}'<>p_platform; end if;
 perform set_config('reach.platform_lock_operation','authorized',true);
 update public.reach_ai_generations set output=jsonb_set(output,'{platformLocks}',updated_locks,true) where id=p_id;
 perform set_config('reach.platform_lock_operation','',true);
 return updated_locks;
end $$;
revoke all on function public.set_reach_platform_lock(uuid,text,boolean) from public,anon;
grant execute on function public.set_reach_platform_lock(uuid,text,boolean) to authenticated;
