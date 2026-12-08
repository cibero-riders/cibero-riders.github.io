\set ON_ERROR_STOP on
begin;
truncate public.reach_ai_request_traces, public.reach_ai_financial_evidence, public.reach_ai_budget_reservations restart identity;
update public.reach_ai_settings set enabled=true,total_budget_micros=5000000,daily_request_limit=20,daily_token_limit=50000;
insert into public.reach_ai_generations(id,task_type,status,input_summary) values ('00000000-0000-0000-0000-000000000201','content','draft','trace test');
select set_config('request.jwt.claim.role','service_role',true);
select public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000201',100,10) as rid \gset
select public.record_reach_ai_request_trace(:'rid',null,null);
select public.record_reach_ai_request_trace(:'rid','req_test12345678',null);
select public.record_reach_ai_request_trace(:'rid',null,'resp_test12345678');
do $$ declare t public.reach_ai_request_traces; begin
  select * into strict t from public.reach_ai_request_traces;
  if t.provider_request_id <> 'req_test12345678' or t.provider_response_id <> 'resp_test12345678' then raise exception 'Trace not persisted'; end if;
  if has_table_privilege('service_role','public.reach_ai_request_traces','select,insert,update,delete') or
     has_function_privilege('authenticated','public.record_reach_ai_request_trace(uuid,text,text)','execute') or
     has_function_privilege('anon','public.record_reach_ai_request_trace(uuid,text,text)','execute') then raise exception 'Trace privilege violation'; end if;
  begin perform public.record_reach_ai_request_trace(t.reservation_id,'req_other',null); raise exception 'Overwrite accepted'; exception when invalid_parameter_value then null; end;
  begin perform public.record_reach_ai_request_trace(t.reservation_id,'bad value',null); raise exception 'Invalid ID accepted'; exception when invalid_parameter_value then null; end;
end $$;
select public.reconcile_reach_ai_budget(:'rid',null,null,false);
do $$ declare t public.reach_ai_request_traces; begin
  select * into strict t from public.reach_ai_request_traces;
  if public.reach_ai_financial_status() <> 'unknown_cost' then raise exception 'Unknown cost not blocked'; end if;
  begin perform public.record_reach_ai_request_trace(t.reservation_id,null,'resp_other'); raise exception 'Settled trace updated'; exception when no_data_found then null; end;
end $$;
rollback;
