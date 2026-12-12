#!/usr/bin/env bash
set -euo pipefail
# Only the explicitly local CI database and synthetic users are permitted.
[[ "${PGHOST:-}" == "127.0.0.1" && "${PGPORT:-}" == "54322" && "${PGDATABASE:-}" == "postgres" ]] || { echo 'Refusing non-local database'; exit 1; }
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
admin=$(psql -Atqc "select user_id from public.admin_users where role='admin' and is_active limit 1")
[[ -n "$admin" ]]
id=20000000-0000-4000-8000-000000000001
psql -v ON_ERROR_STOP=1 -c "insert into public.reach_ai_generations(id,task_type,status,input_summary,output,usage) values ('$id','content','draft','synthetic',jsonb_build_object('content',E'Facebook\\n\\nTexte:\\nOriginal','selection',jsonb_build_object('platforms',jsonb_build_array('Facebook'))),'{}')"
cat > "$tmp/save.sql" <<SQL
\\set VERBOSITY verbose
begin;
set local request.jwt.claim.sub='$admin';
select id from public.reach_ai_generations where id='$id' for update;
select pg_sleep(3);
select public.save_reach_ai_draft_content('$id',E'Facebook\\n\\nTexte:\\nChanged');
commit;
SQL
cat > "$tmp/lock.sql" <<SQL
begin;
set local request.jwt.claim.sub='$admin';
select public.set_reach_platform_lock('$id','Facebook',true);
commit;
SQL
psql -v ON_ERROR_STOP=1 -f "$tmp/save.sql" >"$tmp/save.log" 2>&1 & first=$!
sleep 1
psql -v ON_ERROR_STOP=1 -f "$tmp/lock.sql" >"$tmp/lock.log" 2>&1 & second=$!
set +e; wait "$first"; save_status=$?; wait "$second"; lock_status=$?; set -e
[[ "$save_status" != 0 && "$lock_status" == 0 ]] && grep -q '40001' "$tmp/save.log" && ! grep -qi 'deadlock detected' "$tmp/save.log"
psql -v ON_ERROR_STOP=1 -Atqc "select (output->'platformLocks' ? 'Facebook') and (output->>'content'=E'Facebook\\n\\nTexte:\\nOriginal') from public.reach_ai_generations where id='$id'" | grep -qx t
echo 'Concurrent save and lock failed safely without deadlock; original content retained.'
