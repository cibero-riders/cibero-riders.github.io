import assert from "node:assert/strict";
import test from "node:test";
import { getAiMode } from "../lib/reach/ai-mode.ts";

test("the panel identifies simulated, live and financially blocked modes", () => {
  assert.equal(getAiMode(undefined, undefined), "simulated");
  assert.equal(getAiMode("false", "enabled"), "simulated");
  assert.equal(getAiMode("true", "enabled"), "live");
  assert.equal(getAiMode("true", "disabled"), "blocked");
});
