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
