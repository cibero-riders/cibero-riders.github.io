\set ON_ERROR_STOP on
select set_config('request.jwt.claim.role', 'service_role', false);
update public.reach_ai_settings set enabled=true, total_budget_micros=100;
insert into public.reach_ai_generations(id,task_type,status,input_summary) values ('00000000-0000-0000-0000-000000000001','content','draft','test');
select public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000001', 80, 10) as reservation \gset
do $$ begin
  if has_function_privilege('authenticated','public.reserve_reach_ai_budget(uuid,bigint,integer)','EXECUTE') then raise exception 'authenticated may reserve'; end if;
  if has_function_privilege('authenticated','public.create_reach_ai_draft(text,text,jsonb,text,jsonb)','EXECUTE') then raise exception 'authenticated may forge draft'; end if;
end $$;
select public.reconcile_reach_ai_budget(:'reservation', 50, 5, true);
do $$ declare rid uuid; begin
  select id into rid from public.reach_ai_budget_reservations limit 1;
  begin perform public.reconcile_reach_ai_budget(rid,50,5,true); raise exception 'double reconciliation accepted'; exception when no_data_found then null; end;
end $$;
update public.reach_ai_budget_reservations set created_at=now()-interval '1 day';
update public.reach_ai_settings set total_budget_micros=5000000;
insert into public.reach_ai_generations(id,task_type,status,input_summary) values ('00000000-0000-0000-0000-000000000002','content','draft','test');
select public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000002',4999950,10) as unknown_reservation \gset
select public.reconcile_reach_ai_budget(:'unknown_reservation',null,null,false);
insert into public.reach_ai_generations(id,task_type,status,input_summary) values ('00000000-0000-0000-0000-000000000003','content','draft','test');
do $$ begin
  begin perform public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000003',1,1); raise exception 'cumulative limit bypassed'; exception when invalid_parameter_value then null; end;
  if (select status from public.reach_ai_budget_reservations where generation_id='00000000-0000-0000-0000-000000000002') <> 'unknown_cost' then raise exception 'unknown cost lost'; end if;
end $$;
do $$ begin
  if (select actual_micros from public.reach_ai_budget_reservations where generation_id='00000000-0000-0000-0000-000000000001') <> 50 then raise exception 'bad reconciliation'; end if;
end $$;

set role authenticated;
select set_config('request.jwt.claim.admin', 'false', false);
do $$ begin
  if (select count(*) from public.reach_ai_generations) <> 0 then raise exception 'RLS exposed drafts'; end if;
  begin perform public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000003',1,1); raise exception 'RPC unexpectedly allowed'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.admin', 'true', false);
select (public.create_reach_simulated_draft('content','A sufficiently long test brief','{"content":"original","provider":"forged"}'::jsonb)).id as draft_id \gset
select public.save_reach_ai_draft_content(:'draft_id','edited');
select output->>'content' as saved_content, output->>'provider' as saved_provider from public.reach_ai_generations where id=:'draft_id' \gset
\if :{?saved_content}
\else
\quit 1
\endif
reset role;
do $$ begin
  if not exists (select 1 from public.reach_ai_generations where output->>'content'='edited' and output->>'provider'='simulated' and model='simulated' and usage->>'requests'='0') then raise exception 'draft persistence or metadata invalid'; end if;
end $$;
