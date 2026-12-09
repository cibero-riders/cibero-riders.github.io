import test from "node:test";
import assert from "node:assert/strict";
import { validateMediaRequest, estimateMediaCredits, runwayRequest, runwayAdapter } from "../lib/reach/media-pricing.ts";

const request = { prompt: "Ilustrație curier", ratio: "4:5", quality: "medium", count: 3, references: [] };
test("prețul include toate variantele și referințele", () => {
  assert.equal(estimateMediaCredits(request), 18);
  assert.equal(estimateMediaCredits({...request, references: ["data:image/png;base64,AAAA"]}), 21);
  assert.equal(runwayRequest(request).ratio, "1536:1920");
  assert.equal(runwayRequest({...request, ratio:"9:16"}).ratio, "1088:1920");
});
test("parametrii necunoscuți, numărul de imagini și referințele externe sunt respinși", () => {
  for (const change of [{ count: 1 }, { count: 6 }, { ratio: "auto" }, { quality: "auto" }, { references: ["https://example.com/image.png"] }, { extra: true }]) assert.throws(() => validateMediaRequest({ ...request, ...change }));
});
test("adaptorul trimite un singur lot prin fetch injectat", async () => {
  let calls = 0;
  const adapter = runwayAdapter({ enabled:true, key:"test-fictiv", fetch: async (_url, init) => { calls++; const body=JSON.parse(init.body); assert.equal(body.outputCount, 3); assert.equal(body.model, "gpt_image_2_6_flare"); return Response.json({ id:"497f6eca-6276-4993-bfeb-53cbbbba6f08" }); } });
  assert.equal(await adapter.submit(request,"497f6eca-6276-4993-bfeb-53cbbbba6f08"), "497f6eca-6276-4993-bfeb-53cbbbba6f08"); assert.equal(calls, 1);
});
test("o eroare de transport nu provoacă retrimiterea lotului", async () => {
  let calls=0; const adapter=runwayAdapter({enabled:true,key:"test-fictiv",fetch:async()=>{ calls++; throw new Error("timeout"); }});
  await assert.rejects(adapter.submit(request,"497f6eca-6276-4993-bfeb-53cbbbba6f08")); assert.equal(calls,1);
});

test("orchestrarea rezervă înainte de furnizor și nu retrimite la redeschidere", async () => {
  const { beginMediaBatch } = await import("../lib/reach/media-pricing.ts");
  const calls=[]; let first=true;
  const ledger={reserveAndClaim:async (_k,_i,c)=>{calls.push(`reserve:${c}`); const shouldSubmit=first; first=false; return {batchId:"batch",shouldSubmit}},recordTask:async()=>calls.push("record"),markUnknown:async()=>calls.push("unknown")};
  const provider={submit:async()=>{calls.push("provider");return "task"}};
  const id="497f6eca-6276-4993-bfeb-53cbbbba6f08";
  assert.deepEqual(await beginMediaBatch(request,id,ledger,provider),{batchId:"batch",resumed:false});
  assert.deepEqual(await beginMediaBatch(request,id,ledger,provider),{batchId:"batch",resumed:true});
  assert.deepEqual(calls,["reserve:18","provider","record","reserve:18"]);
});
test("eșecul rezervării blochează furnizorul; costul incert păstrează rezervarea", async () => {
  const { beginMediaBatch } = await import("../lib/reach/media-pricing.ts");
  const id="497f6eca-6276-4993-bfeb-53cbbbba6f08"; let calls=0,unknown=0;
  const provider={submit:async()=>{calls++; throw Error("timeout")}};
  const base={reserveAndClaim:async()=>({batchId:"batch",shouldSubmit:true}),recordTask:async()=>{},markUnknown:async()=>{unknown++}};
  await assert.rejects(beginMediaBatch(request,id,{...base,reserveAndClaim:async()=>{throw Error("buget")}},provider)); assert.equal(calls,0);
  await assert.rejects(beginMediaBatch(request,id,base,provider)); assert.equal(calls,1); assert.equal(unknown,1);
});

test('adaptorul este dezactivat implicit', () => assert.throws(() => runwayAdapter({key:'test-fictiv',fetch:async()=>new Response()})));

test("interogarea stării este doar GET și respinge răspunsuri nevalide",async()=>{
 const id="497f6eca-6276-4993-bfeb-53cbbbba6f08"; let calls=0;
 const adapter=runwayAdapter({enabled:true,key:"test-fictiv",fetch:async (_url,opts)=>{calls++;assert.equal(opts.method,"GET");return Response.json({id,status:"SUCCEEDED",output:["https://example.invalid/mock.png"]})}});
 assert.deepEqual(await adapter.poll(id),{status:"succeeded",outputs:["https://example.invalid/mock.png"]});
 await assert.rejects(adapter.poll("invalid")); assert.equal(calls,1);
 const bad=runwayAdapter({enabled:true,key:"test-fictiv",fetch:async()=>Response.json({id,status:"SUCCEEDED",output:[]})}); await assert.rejects(bad.poll(id));
});
test("planul pe variante are un singur rezultat per apel și costul complet",async()=>{
 const { runwayVariantRequests }=await import("../lib/reach/media-pricing.ts");
 const plan=runwayVariantRequests(request,[{prompt:"Compoziția unu"},{prompt:"Compoziția doi"},{prompt:"Compoziția trei"}]);
 assert.equal(plan.estimatedCredits,18); assert.deepEqual(plan.requests.map(x=>x.outputCount),[1,1,1]); assert.equal(new Set(plan.requests.map(x=>x.promptText)).size,3);
 assert.throws(()=>runwayVariantRequests(request,[{prompt:"unu"}])); assert.throws(()=>runwayVariantRequests(request,[{prompt:""},{prompt:"doi"},{prompt:"trei"}]));
});
test("trimiterea variantei pregătește exact o imagine și nu repetă apelul",async()=>{
 let calls=0; const adapter=runwayAdapter({enabled:true,key:"test-fictiv",fetch:async (_url,opts)=>{calls++;const body=JSON.parse(opts.body);assert.equal(opts.headers["X-Runway-Tags"],"reach:497f6eca62764993bfeb53cbbbba6f08-2");assert.equal(body.outputCount,1);assert.equal(body.promptText,"Al doilea");return Response.json({id:"497f6eca-6276-4993-bfeb-53cbbbba6f08"})}});
 await adapter.submitVariant(request,[{prompt:"Primul"},{prompt:"Al doilea"},{prompt:"Al treilea"}],2,"497f6eca-6276-4993-bfeb-53cbbbba6f08"); assert.equal(calls,1);
 await assert.rejects(adapter.submitVariant(request,[{prompt:"Primul"},{prompt:"Al doilea"},{prompt:"Al treilea"}],4,"497f6eca-6276-4993-bfeb-53cbbbba6f08")); assert.equal(calls,1);
});
test("trasabilitatea lipsă blochează trimiterea înainte de fetch",async()=>{
 let calls=0; const adapter=runwayAdapter({enabled:true,key:"test-fictiv",fetch:async()=>{calls++;return Response.json({})}});
 await assert.rejects(adapter.submit(request,"invalid")); assert.equal(calls,0);
});
