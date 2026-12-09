import { test } from "node:test";
import assert from "node:assert/strict";
import { saveMediaOutputs } from "../lib/reach/media-save-outputs.ts";

test("storage failure on the first result remains recoverable", async () => {
  const attempted = [];
  const result = await saveMediaOutputs([1, 2], async variant => { attempted.push(variant); throw Error("storage unavailable"); });
  assert.deepEqual(result, { status: "partial", saved: 0 });
  assert.deepEqual(attempted, [1]);
});

test("later storage failure preserves the number already saved", async () => {
  const result = await saveMediaOutputs([1, 2], async variant => { if (variant === 2) throw Error("insert unavailable"); });
  assert.deepEqual(result, { status: "partial", saved: 1 });
});

test("all saved results complete without resubmission", async () => {
  const calls = [];
  const result = await saveMediaOutputs([1, 2], async variant => { calls.push(variant); });
  assert.deepEqual(result, { status: "completed", saved: 2 });
  assert.deepEqual(calls, [1, 2]);
});
