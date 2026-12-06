import test from "node:test";
import assert from "node:assert/strict";
import { financialDependencies } from "../lib/reach/ai-financial.ts";
import { orchestrateAi } from "../lib/reach/ai-orchestrator.ts";

function setup({ reservationFails = false, providerFails = false } = {}) {
  const calls = [];
  const backend = {
    createDraft: async (input) => { calls.push(["draft", input]); return "draft-1"; },
    reserve: async (...args) => { calls.push(["reserve", ...args]); if (reservationFails) throw Error("limit"); return "reservation-1"; },
    reconcile: async (...args) => { calls.push(["reconcile", ...args]); },
    save: async (...args) => { calls.push(["save", ...args]); return "saved"; },
  };
  const deps = { authorize: async () => calls.push(["authorize"]), validate: async () => "validated", ...financialDependencies(backend), generate: async () => { calls.push(["generate"]); if (providerFails) throw Error("timeout"); return "result"; } };
  return { calls, deps };
}
test("financial adapter reserves, reconciles and saves the same draft", async () => {
  const { calls, deps } = setup();
  assert.equal(await orchestrateAi({}, deps), "saved");
  assert.deepEqual(calls, [["authorize"], ["draft", "validated"], ["reserve", "draft-1", 1, 1], ["generate"], ["reconcile", "reservation-1", { known: true, micros: 0, tokens: 0 }], ["save", "draft-1", "validated", "result"]]);
});
test("failed reservation blocks the provider", async () => {
  const { calls, deps } = setup({ reservationFails: true });
  await assert.rejects(orchestrateAi({}, deps), /limit/);
  assert.equal(calls.some(([name]) => name === "generate"), false);
});
test("provider error records unknown cost", async () => {
  const { calls, deps } = setup({ providerFails: true });
  await assert.rejects(orchestrateAi({}, deps), /timeout/);
  assert.deepEqual(calls.at(-1), ["reconcile", "reservation-1", { known: false, micros: null, tokens: null }]);
});
