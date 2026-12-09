\set ON_ERROR_STOP on
do $$ begin if current_database() not in ('reach_test','media_concurrency') then raise exception 'Isolated test database required'; end if; end $$;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001') on conflict do nothing;
select set_config('request.jwt.claim.role','service_role',false);
do $$ begin
  begin perform public.reserve_reach_media_job('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000001','{}',10); raise exception 'expected disabled'; exception when insufficient_privilege then null; end;
  if has_function_privilege('authenticated','public.reserve_reach_media_job(uuid,uuid,jsonb,integer)','EXECUTE') then raise exception 'authenticated may reserve'; end if;
  if has_table_privilege('authenticated','public.reach_media_jobs','UPDATE') then raise exception 'authenticated may update'; end if;
end $$;
update public.reach_media_settings set enabled=true;
create temporary table result as select * from public.reserve_reach_media_job('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000001','{"model":"fixture"}',120);
do $$ declare b boolean; begin
 select should_submit into b from result; if b is distinct from true then raise exception 'not claimed'; end if;
 select should_submit into b from public.reserve_reach_media_job('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000001','{"model":"fixture"}',120);
 if b is distinct from false then raise exception 'duplicate submitted'; end if;
 begin perform public.reserve_reach_media_job('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000001','{"model":"changed"}',120); raise exception 'expected idempotency conflict'; exception when invalid_parameter_value then null; end;
 begin perform public.reserve_reach_media_job('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000001','{}',81); raise exception 'expected cap'; exception when invalid_parameter_value then null; end;
end $$;
select public.mark_reach_media_job(job_id,'submitted','00000000-0000-4000-8000-000000000100',null) from result;
select public.mark_reach_media_job(job_id,'reconciled',null,100) from result;
do $$ begin
 begin perform public.mark_reach_media_job((select job_id from result),'reconciled',null,100); raise exception 'expected duplicate reconciliation'; exception when invalid_parameter_value then null; end;
end $$;
create temporary table unknown_job as select * from public.reserve_reach_media_job('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000001','{}',100);
select public.mark_reach_media_job(job_id,'unknown_cost',null,null) from unknown_job;
do $$ declare b record; begin
  select * into b from public.reach_media_budget_status();
  if b.budget_credits <> 200 or b.confirmed_credits <> 100 or b.held_credits <> 100 or b.available_credits <> 0 or b.uncertain is not true then raise exception 'Incorrect media budget status'; end if;
  if has_function_privilege('authenticated','public.reach_media_budget_status()','EXECUTE') then raise exception 'Budget RPC exposed'; end if;
end $$;
do $$ begin
 begin perform public.reserve_reach_media_job('00000000-0000-4000-8000-000000000013','00000000-0000-4000-8000-000000000001','{}',1); raise exception 'expected unknown cost block'; exception when object_not_in_prerequisite_state then null; end;
end $$;
select 'MEDIA_LEDGER_TESTS_OK' as result;
set role authenticated;
select set_config('request.jwt.claim.admin','false',false);
do $$ begin
  if exists(select 1 from public.reach_media_jobs) then raise exception 'RLS exposed jobs'; end if;
  begin perform public.reserve_reach_media_job('00000000-0000-4000-8000-000000000099','00000000-0000-4000-8000-000000000001','{}',1); raise exception 'RPC unexpectedly allowed'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.admin','true',false);
do $$ begin
  if (select count(*) from public.reach_media_jobs) <> 2 then raise exception 'Admin RLS read failed'; end if;
end $$;
reset role;
