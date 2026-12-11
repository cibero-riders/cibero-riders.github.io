import test from "node:test";
import assert from "node:assert/strict";
import { validateSelection, audiences, objectives, platforms, materials } from "../lib/reach/ai-selection.ts";

const base = { audience: audiences[0], objective: objectives[0], platforms: [platforms[0]], materials: [materials[0]] };
test("each audience and objective is accepted", () => {
  for (const audience of audiences) for (const objective of objectives) assert.deepEqual(validateSelection({ ...base, audience, objective }), { ...base, audience, objective });
});
test("selected platforms and materials remain distinct and intact", () => {
  const selection = { ...base, platforms: ["Facebook", "YouTube"], materials: ["Texte", "Calendar editorial"] };
  assert.deepEqual(validateSelection(selection), selection);
});
test("empty, duplicate, unsupported, oversized and extra choices fail closed", () => {
  for (const value of [{ ...base, platforms: [] }, { ...base, materials: [] }, { ...base, platforms: ["Facebook", "Facebook"] }, { ...base, audience: "other" }, { ...base, materials: ["other"] }, { ...base, platforms: [...platforms], materials: [...materials] }, { ...base, extra: true }]) assert.throws(() => validateSelection(value));
});
