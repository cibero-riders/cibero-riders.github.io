\set ON_ERROR_STOP on
do $$ begin if current_database() not in ('reach_test','media_concurrency') then raise exception 'Isolated test database required'; end if; end $$;
select set_config('request.jwt.claim.role','service_role',false);
-- Delete only the prior suite's synthetic unknown-cost hold in the isolated database.
delete from public.reach_media_jobs where request_key='00000000-0000-4000-8000-000000000012';
update public.reach_media_settings set enabled=true;
insert into public.reach_media_jobs(id,request_key,created_by,configuration,estimated_credits,status) values ('00000000-0000-4000-8000-000000000401','00000000-0000-4000-8000-000000000402','00000000-0000-4000-8000-000000000001','{}',10,'reserved');
select public.prepare_reach_media_tasks('00000000-0000-4000-8000-000000000401','[{"preset":"cibero_premium","version":"1.0","prompt":"Primul"},{"preset":"cibero_authentic","version":"1.0","prompt":"Al doilea"}]');
select public.prepare_reach_media_tasks('00000000-0000-4000-8000-000000000401','[{"preset":"cibero_premium","version":"1.0","prompt":"Primul"},{"preset":"cibero_authentic","version":"1.0","prompt":"Al doilea"}]');
do $$ begin
  if public.claim_reach_media_task('00000000-0000-4000-8000-000000000401',1) is distinct from true then raise exception 'First claim failed'; end if;
  if public.claim_reach_media_task('00000000-0000-4000-8000-000000000401',1) is distinct from false then raise exception 'Duplicate claim accepted'; end if;
  begin perform public.claim_reach_media_task('00000000-0000-4000-8000-000000000401',2); raise exception 'Expected unresolved block'; exception when object_not_in_prerequisite_state then null; end;
  begin perform public.mark_reach_media_job('00000000-0000-4000-8000-000000000401','reconciled',null,0); raise exception 'Expected settlement block'; exception when object_not_in_prerequisite_state then null; end;
end $$;
select public.finish_reach_media_task('00000000-0000-4000-8000-000000000401',1,'submitted','00000000-0000-4000-8000-000000000411');
do $$ begin
  if public.claim_reach_media_poll('00000000-0000-4000-8000-000000000401',1) is distinct from true then raise exception 'Initial poll rejected'; end if;
  if public.claim_reach_media_poll('00000000-0000-4000-8000-000000000401',1) is distinct from false then raise exception 'Rapid repeated poll accepted'; end if;
  if has_function_privilege('authenticated','public.claim_reach_media_poll(uuid,integer)','EXECUTE') then raise exception 'Authenticated poll claim permitted'; end if;
end $$;
do $$ begin if public.claim_reach_media_task('00000000-0000-4000-8000-000000000401',2) is distinct from true then raise exception 'Second claim failed'; end if; end $$;
select public.finish_reach_media_task('00000000-0000-4000-8000-000000000401',2,'unknown_cost',null);
do $$ begin
 if (select status from public.reach_media_jobs where id='00000000-0000-4000-8000-000000000401') <> 'unknown_cost' then raise exception 'Unknown cost not preserved'; end if;
 if has_function_privilege('authenticated','public.claim_reach_media_task(uuid,integer)','EXECUTE') then raise exception 'Authenticated claim permitted'; end if;
end $$;
select 'MEDIA_VARIANTS_OK' as result;
insert into public.reach_media_jobs(id,request_key,created_by,configuration,estimated_credits,status) values ('00000000-0000-4000-8000-000000000421','00000000-0000-4000-8000-000000000422','00000000-0000-4000-8000-000000000001','{}',10,'reserved');
select public.prepare_reach_media_tasks('00000000-0000-4000-8000-000000000421','[{"preset":"a","version":"1","prompt":"Unu"},{"preset":"b","version":"1","prompt":"Doi"}]');
do $$ begin
  begin perform public.claim_reach_media_task('00000000-0000-4000-8000-000000000421',1); raise exception 'Expected global unknown block'; exception when object_not_in_prerequisite_state then null; end;
end $$;
-- Clear only the synthetic fixtures in this disposable database.
delete from public.reach_media_tasks where job_id in ('00000000-0000-4000-8000-000000000401','00000000-0000-4000-8000-000000000421');
delete from public.reach_media_jobs where id in ('00000000-0000-4000-8000-000000000401','00000000-0000-4000-8000-000000000421');
insert into public.reach_media_jobs(id,request_key,created_by,configuration,estimated_credits,status) values ('00000000-0000-4000-8000-000000000431','00000000-0000-4000-8000-000000000432','00000000-0000-4000-8000-000000000001','{"provider":"simulated"}',10,'reserved');
select public.prepare_reach_media_tasks('00000000-0000-4000-8000-000000000431','[{"preset":"a","version":"1","prompt":"Unu"},{"preset":"b","version":"1","prompt":"Doi"}]');
select public.claim_reach_media_task('00000000-0000-4000-8000-000000000431',1);
select public.finish_reach_media_task('00000000-0000-4000-8000-000000000431',1,'submitted','00000000-0000-4000-8000-000000000441');
do $$ begin begin perform public.mark_reach_media_job('00000000-0000-4000-8000-000000000431','reconciled',null,0); raise exception 'Expected incomplete simulation block'; exception when object_not_in_prerequisite_state then null; end; end $$;
select public.claim_reach_media_task('00000000-0000-4000-8000-000000000431',2);
select public.finish_reach_media_task('00000000-0000-4000-8000-000000000431',2,'submitted','00000000-0000-4000-8000-000000000442');
select public.mark_reach_media_job('00000000-0000-4000-8000-000000000431','reconciled',null,0);
-- Minimal local fixtures for the result-ownership invariant; never applied remotely.
create table public.reach_media_sessions(id uuid primary key,financial_job_id uuid);
create table public.reach_media_assets(id uuid primary key,session_id uuid,variant_index integer);
insert into public.reach_media_jobs(id,request_key,created_by,configuration,estimated_credits,status) values ('00000000-0000-4000-8000-000000000451','00000000-0000-4000-8000-000000000452','00000000-0000-4000-8000-000000000001','{"provider":"live"}',10,'reserved');
insert into public.reach_media_tasks(id,job_id,variant_index,plan,status,provider_task_id) values ('00000000-0000-4000-8000-000000000453','00000000-0000-4000-8000-000000000451',1,'{"prompt":"test"}','submitted','00000000-0000-4000-8000-000000000454');
select public.record_reach_media_result('00000000-0000-4000-8000-000000000451',1,'storage_failed');
do $$ begin
  if (select status from public.reach_media_jobs where id='00000000-0000-4000-8000-000000000451') <> 'unknown_cost' then raise exception 'Uncertain live cost must remain held'; end if;
  begin perform public.record_reach_media_result('00000000-0000-4000-8000-000000000451',1,'stored'); raise exception 'Expected missing asset rejection'; exception when invalid_parameter_value then null; end;
end $$;
insert into public.reach_media_sessions(id,financial_job_id) values ('00000000-0000-4000-8000-000000000455','00000000-0000-4000-8000-000000000451');
insert into public.reach_media_assets(id,session_id,variant_index) values ('00000000-0000-4000-8000-000000000456','00000000-0000-4000-8000-000000000455',1);
select public.record_reach_media_result('00000000-0000-4000-8000-000000000451',1,'stored');
do $$ begin
  if (select status from public.reach_media_jobs where id='00000000-0000-4000-8000-000000000451') <> 'unknown_cost' then raise exception 'Stored file must not release unknown cost'; end if;
end $$;
select public.record_reach_media_result('00000000-0000-4000-8000-000000000451',1,'stored');
