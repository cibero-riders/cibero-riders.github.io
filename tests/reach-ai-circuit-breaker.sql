\set ON_ERROR_STOP on
-- This file runs only against disposable local/CI databases.
truncate public.reach_ai_financial_evidence, public.reach_ai_budget_reservations restart identity;
update public.reach_ai_settings set enabled=true,total_budget_micros=500,daily_request_limit=20,daily_token_limit=50000;
insert into public.reach_ai_generations(id,task_type,status,input_summary) values
('00000000-0000-0000-0000-000000000101','content','draft','breaker test'),
('00000000-0000-0000-0000-000000000102','content','draft','breaker test'),
('00000000-0000-0000-0000-000000000103','content','draft','breaker test');
select set_config('request.jwt.claim.role','service_role',false);
do $$ begin
  if has_function_privilege('authenticated','public.recover_reach_ai_budget(uuid,bigint,integer,text)','EXECUTE')
     or has_function_privilege('anon','public.recover_reach_ai_budget(uuid,bigint,integer,text)','EXECUTE')
     or has_table_privilege('service_role','public.reach_ai_budget_reservations','UPDATE')
     or has_table_privilege('service_role','public.reach_ai_budget_reservations','DELETE')
     or has_table_privilege('service_role','public.reach_ai_settings','UPDATE')
     or has_table_privilege('service_role','public.reach_ai_financial_evidence','INSERT') then
    raise exception 'Unexpected financial privilege';
  end if;
end $$;
set role authenticated;
do $$ begin
  begin perform public.recover_reach_ai_budget('00000000-0000-0000-0000-000000000001',0,0,'resp_12345678'); raise exception 'Authenticated recovery allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set role service_role;
do $$ begin
  begin update public.reach_ai_settings set total_budget_micros=5000000; raise exception 'Backend changed the ceiling directly'; exception when insufficient_privilege then null; end;
  begin delete from public.reach_ai_budget_reservations; raise exception 'Backend deleted ledger entries'; exception when insufficient_privilege then null; end;
end $$;
reset role;

select public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000101',100,10) as first_id \gset
do $$ begin
  if public.reach_ai_financial_status() <> 'in_progress' then raise exception 'In-progress state missing'; end if;
  begin perform public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000102',100,10); raise exception 'Second reservation allowed'; exception when sqlstate 'P7501' then null; end;
end $$;
-- Timeout or unknown provider outcome remains blocked.
select public.reconcile_reach_ai_budget(:'first_id',null,null,false);
do $$ declare rid uuid; begin
  select id into rid from public.reach_ai_budget_reservations where generation_id='00000000-0000-0000-0000-000000000101';
  if public.reach_ai_financial_status() <> 'unknown_cost' then raise exception 'Unknown state missing'; end if;
  begin perform public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000102',100,10); raise exception 'Unknown cost allowed reservation'; exception when sqlstate 'P7502' then null; end;
  begin perform public.recover_reach_ai_budget(rid,0,0,'invalid'); raise exception 'Invalid evidence accepted'; exception when invalid_parameter_value then null; end;
end $$;
select public.recover_reach_ai_budget(:'first_id',0,0,'resp_12345678');
do $$ begin
  if (select actual_micros from public.reach_ai_budget_reservations where generation_id='00000000-0000-0000-0000-000000000101') <> 100 then raise exception 'Recovery released reservation'; end if;
  if (select count(*) from public.reach_ai_financial_evidence where kind='verified_recovery') <> 1 then raise exception 'Evidence not retained'; end if;
end $$;
select public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000102',100,10) as second_id \gset
-- Overrun is recorded and locks the breaker instead of silently settling.
select public.reconcile_reach_ai_budget(:'second_id',400,20,true);
do $$ begin
  if public.reach_ai_financial_status() <> 'unknown_cost' then raise exception 'Overrun did not trip breaker'; end if;
  if not exists(select 1 from public.reach_ai_financial_evidence where kind='overrun' and verified_micros=400) then raise exception 'Overrun evidence missing'; end if;
end $$;
-- A later recovery cannot erase the larger observed cost, even if it supplies zero.
select public.recover_reach_ai_budget(:'second_id',0,0,'openai-usage:12345678');
do $$ begin
  if (select actual_micros from public.reach_ai_budget_reservations where generation_id='00000000-0000-0000-0000-000000000102') <> 400 then raise exception 'Overrun was reduced'; end if;
  if public.reach_ai_financial_status() <> 'budget_exhausted' then raise exception 'Ceiling was bypassed'; end if;
  begin perform public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000103',1,1); raise exception 'Ceiling did not block'; exception when sqlstate 'P7503' then null; end;
end $$;
