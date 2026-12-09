import assert from "node:assert/strict";
import test from "node:test";
import { validateStructured } from "../lib/reach/ai-live-financial.ts";
import { creativeErrorDisposition, reconciledCreativeResponse } from "../lib/reach/financial-status.ts";

const selection = { audience: "Toate categoriile", objective: "Informare", platforms: ["Facebook", "YouTube"], materials: ["Texte", "Calendar editorial"] };
const example = () => ({ summary: "Summary", audience: ["Couriers"], recommendations: ["First idea", "Second idea"], warnings: [], packages: ["facebook", "youtube"].map(platform => ({ platform, sections: [{ kind: "text", body: "A natural message without forced headings." }, { kind: "calendar", body: "Monday: a useful introduction." }], hooks: ["Start with clarity", "A practical first step"], ctas: ["Ask our team", "Explore the details"] })) });
test("natural Romanian and English prose renders without literal labels", () => {
  for (const language of ["ro", "en"]) { const input = example(); if (language === "ro") { input.packages[0].sections[0].body = "Un mesaj firesc, fără etichete numerotate."; input.packages[0].hooks = ["O idee practică", "Primii pași"]; input.packages[0].ctas = ["Cere detalii", "Discută cu echipa"]; } const result = validateStructured(input, selection, language); assert.equal(result.ok, true); assert.match(result.value.content, language === "ro" ? /Un mesaj firesc/ : /A natural message/); assert.match(result.value.content, /Facebook/); assert.match(result.value.content, /YouTube/); }
});
test("coverage failures have separate sanitized diagnostics", () => {
  for (const [mutate,reason] of [[x=>x.packages.pop(),"output_platform_missing"],[x=>x.packages[1].platform="facebook","output_platform_duplicate"],[x=>x.packages[0].sections.pop(),"output_material_missing"],[x=>x.packages[0].sections[0].body="  ","output_section_content"],[x=>x.packages[0].sections[0].kind="video","output_material_unexpected"]]) { const x=example();mutate(x);assert.deepEqual(validateStructured(x,selection,"ro"),{ok:false,reason}); }
});
test("hooks and CTA can be omitted but duplicate alternatives remain invalid",()=>{
 const x=example();x.packages[0].hooks=[];x.packages[0].ctas=[];assert.equal(validateStructured(x,selection,"ro").ok,true);
 x.packages[0].ctas=["same","same"];assert.deepEqual(validateStructured(x,selection,"ro"),{ok:false,reason:"output_ctas"});
});
test("visual-only scope does not invent text or require CTA alternatives", () => {
  const selected = { ...selection, platforms: ["Facebook"], materials: ["Concepte vizuale"] };
  const x = example(); x.packages = [{ platform: "facebook", sections: [{ kind: "visual", body: "A quiet street scene." }], hooks: [], ctas: [] }];
  const result = validateStructured(x, selected, "en"); assert.equal(result.ok, true); assert.doesNotMatch(result.value.content, /CTA:/);
  x.packages[0].ctas.push("Unrequested CTA"); assert.deepEqual(validateStructured(x, selected, "en"), {ok:false,reason:"output_ctas"});
});
test("oversized content fails closed", () => {
  const x = example(); x.packages[0].sections[0].body = "x".repeat(6000);
  assert.deepEqual(validateStructured(x, selection, "ro"), {ok:false,reason:"output_length"});
});
test("reconciled creative error is preserved for exhausted limits, not uncertain finance", () => {
  assert.equal(creativeErrorDisposition("ready"), "show_creative");
  for (const status of ["daily_limit", "budget_exhausted"]) assert.equal(creativeErrorDisposition(status), "show_both");
  for (const status of ["unknown_cost", "in_progress", "disabled", undefined]) assert.equal(creativeErrorDisposition(status), "show_block");
  const result = reconciledCreativeResponse("daily_limit", "Conținut invalid; consum reconciliat.");
  assert.equal(result.error, "Conținut invalid; consum reconciliat."); assert.match(result.nextAttemptBlock, /limita zilnică/);
  assert.equal(reconciledCreativeResponse("unknown_cost", "Conținut invalid; consum reconciliat."), null);
});

test("duplicate materials are rejected with a distinct diagnostic",()=>{
 const x=example();x.packages[0].sections[1].kind="text";assert.deepEqual(validateStructured(x,selection,"ro"),{ok:false,reason:"output_material_duplicate"});
});
