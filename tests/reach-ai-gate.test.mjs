import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../supabase/migrations/029_reach_ai_budget_controls.sql", import.meta.url), "utf8");
const service = await readFile(new URL("../lib/reach/ai.ts", import.meta.url), "utf8");

test("financial RPCs are backend-only", () => {
  assert.match(migration, /revoke all on function public\.reserve_reach_ai_budget[\s\S]*authenticated/);
  assert.match(migration, /grant execute on function public\.reserve_reach_ai_budget[\s\S]*to service_role/);
  assert.match(migration, /auth\.role\(\) <> 'service_role'/);
});
test("reservation integrity covers nulls and one-time reconciliation", () => {
  assert.match(migration, /reach_ai_reservation_state_integrity/);
  assert.match(migration, /status='reserved'[\s\S]*actual_micros is null/);
  assert.match(migration, /where id=p_reservation_id and status='reserved'/);
});
test("cumulative ceiling and daily limits stay independent", () => {
  assert.match(migration, /cumulative\+p_estimated_micros>cfg\.total_budget_micros/);
  assert.match(migration, /created_at>=date_trunc\('day',now\(\)\)/);
  assert.match(migration, /pg_advisory_xact_lock/);
});
test("live client is opt-in and computes a conservative maximum", () => {
  assert.match(service, /REACH_AI_LIVE_ENABLED !== "true"/);
  assert.match(service, /maximumAiCostMicros/);
  assert.match(service, /maxOutputTokens/);
});
