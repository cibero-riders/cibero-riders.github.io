set -euo pipefail
psql -v ON_ERROR_STOP=1 <<'SQL'
truncate public.reach_ai_budget_reservations;
update public.reach_ai_settings set total_budget_micros=5000000, enabled=true;
insert into public.reach_ai_generations(id,task_type,status,input_summary) values
('00000000-0000-0000-0000-000000000011','content','draft','concurrency'),
('00000000-0000-0000-0000-000000000012','content','draft','concurrency');
SQL
reserve() { psql -v ON_ERROR_STOP=1 -c "select set_config('request.jwt.claim.role','service_role',false); select public.reserve_reach_ai_budget('$1',3000000,1);"; }
set +e
reserve 00000000-0000-0000-0000-000000000011 & first=$!
reserve 00000000-0000-0000-0000-000000000012 & second=$!
wait "$first"; a=$?
wait "$second"; b=$?
set -e
if { [ "$a" -eq 0 ] && [ "$b" -eq 0 ]; } || { [ "$a" -ne 0 ] && [ "$b" -ne 0 ]; }; then exit 1; fi
test "$(psql -Atc 'select sum(estimated_micros) from public.reach_ai_budget_reservations')" = 3000000
