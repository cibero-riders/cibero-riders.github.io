#!/usr/bin/env bash
set -euo pipefail
[ "${REACH_MEDIA_ISOLATED_TEST:-}" = 1 ] || { echo 'Isolated test opt-in required' >&2; exit 1; }
case "${PGHOST:-local}" in local|localhost|127.0.0.1) ;; *) echo 'Local database required' >&2; exit 1 ;; esac
case "${PGDATABASE:-}" in reach_test|media_concurrency) ;; *) echo 'Unexpected database' >&2; exit 1 ;; esac
# CI fixture only: these UUIDs and the database contain no real data.
psql -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001') on conflict do nothing;
update public.reach_media_settings set enabled=true;
SQL
run_reserve() {
  local request_id="$1"
  psql -v ON_ERROR_STOP=1 -c "select set_config('request.jwt.claim.role','service_role',false); select * from public.reserve_reach_media_job('$request_id','00000000-0000-4000-8000-000000000001','{}',120);"
}
set +e
run_reserve '00000000-0000-4000-8000-000000000021' > /dev/null 2>&1 & first=$!
run_reserve '00000000-0000-4000-8000-000000000022' > /dev/null 2>&1 & second=$!
wait "$first"; a=$?
wait "$second"; b=$?
set -e
if ! { [ "$a" -eq 0 ] && [ "$b" -ne 0 ]; } && ! { [ "$a" -ne 0 ] && [ "$b" -eq 0 ]; }; then echo 'Expected exactly one successful reservation' >&2; exit 1; fi
count=$(psql -At -c "select count(*) from public.reach_media_jobs where request_key in ('00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000022')")
[ "$count" = '1' ] || { echo 'Unexpected reservation count' >&2; exit 1; }
psql -v ON_ERROR_STOP=1 -c "delete from public.reach_media_jobs where request_key in ('00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000022'); update public.reach_media_settings set enabled=false;"
echo 'MEDIA_CONCURRENCY_OK'
