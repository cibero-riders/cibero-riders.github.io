set -euo pipefail
# Only run against a disposable test database.
psql -v ON_ERROR_STOP=1 <<'SQL'
truncate public.reach_ai_financial_evidence, public.reach_ai_budget_reservations restart identity;
update public.reach_ai_settings set total_budget_micros=5000000, enabled=true;
insert into public.reach_ai_generations(id,task_type,status,input_summary) values
('00000000-0000-0000-0000-000000000111','content','draft','breaker concurrency'),
('00000000-0000-0000-0000-000000000112','content','draft','breaker concurrency');
SQL
reserve() { psql -v ON_ERROR_STOP=1 -c "select set_config('request.jwt.claim.role','service_role',false); select public.reserve_reach_ai_budget('$1',100,1);"; }
set +e
reserve 00000000-0000-0000-0000-000000000111 & first=$!
reserve 00000000-0000-0000-0000-000000000112 & second=$!
wait "$first"; a=$?
wait "$second"; b=$?
set -e
if { [ "$a" -eq 0 ] && [ "$b" -eq 0 ]; } || { [ "$a" -ne 0 ] && [ "$b" -ne 0 ]; }; then exit 1; fi
# A fresh connection models interruption/redeploy after the first commit.
test "$(psql -Atc "select set_config('request.jwt.claim.role','service_role',false); select public.reach_ai_financial_status();" | tail -n 1)" = in_progress
test "$(psql -Atc "select count(*) from public.reach_ai_budget_reservations where status='reserved';")" = 1
# Reservation, settlement and recovery must take the same transaction lock.
test "$(psql -Atc "select bool_and(position('pg_advisory_xact_lock(hashtext(''reach_ai_budget''))' in pg_get_functiondef(p.oid)) > 0) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('reserve_reach_ai_budget','reconcile_reach_ai_budget','recover_reach_ai_budget');")" = t
reservation="$(psql -Atc "select id from public.reach_ai_budget_reservations where status='reserved';")"
settle() { psql -v ON_ERROR_STOP=1 -c "select set_config('request.jwt.claim.role','service_role',false); select public.reconcile_reach_ai_budget('$reservation',50,1,true);"; }
set +e
settle & first=$!
settle & second=$!
wait "$first"; a=$?
wait "$second"; b=$?
set -e
if { [ "$a" -eq 0 ] && [ "$b" -eq 0 ]; } || { [ "$a" -ne 0 ] && [ "$b" -ne 0 ]; }; then exit 1; fi
test "$(psql -Atc "select count(*) from public.reach_ai_budget_reservations where status='reconciled' and actual_micros=50;")" = 1
