import assert from "node:assert/strict";
import test from "node:test";
import { orchestrateAi } from "../lib/reach/ai-orchestrator.ts";

function harness(failReservation = false, failProvider = false) {
  const calls = [];
  const step = (name, value) => async () => { calls.push(name); return value; };
  return { calls, deps: {
    authorize: step("authorize"), validate: step("validate", "input"), estimate: step("estimate", 10),
    reserve: async () => { calls.push("reserve"); if (failReservation) throw Error("budget"); return "reservation"; },
    generate: async () => { calls.push("generate"); if (failProvider) throw Error("timeout"); return "output"; },
    reconcile: async (_reservation, response) => { calls.push(response === null ? "reconcile-unknown" : "reconcile"); },
    save: step("save", "draft"),
  } };
}

test("runs the actual orchestration in order", async () => {
  const { calls, deps } = harness();
  assert.equal(await orchestrateAi({}, deps), "draft");
  assert.deepEqual(calls, ["authorize", "validate", "estimate", "reserve", "generate", "reconcile", "save"]);
});
test("does not call the provider when reservation fails", async () => {
  const { calls, deps } = harness(true);
  await assert.rejects(orchestrateAi({}, deps), /budget/);
  assert.deepEqual(calls, ["authorize", "validate", "estimate", "reserve"]);
});
test("retains an unknown-cost reservation on provider failure", async () => {
  const { calls, deps } = harness(false, true);
  await assert.rejects(orchestrateAi({}, deps), /timeout/);
  assert.deepEqual(calls, ["authorize", "validate", "estimate", "reserve", "generate", "reconcile-unknown"]);
});
