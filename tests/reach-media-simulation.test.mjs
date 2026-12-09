import test from "node:test";
import assert from "node:assert/strict";
import { makeSimulatedImage, normalizeStudioImage } from "../lib/reach/media-simulation.ts";
test("simularea produce PNG distincte și raporturile exacte",async()=>{
 for(const [ratio,w,h] of [["1:1",256,256],["4:5",256,320],["9:16",216,384],["16:9",384,216]]) {
  const a=await makeSimulatedImage(ratio,1),b=await makeSimulatedImage(ratio,2); assert.equal(a.width,w); assert.equal(a.height,h); assert.notDeepEqual(a.bytes,b.bytes); const normal=await normalizeStudioImage(a.bytes); assert.equal(normal.width,w); assert.equal(normal.height,h);
 }
});
test("respinge conținut invalid, format incorect și input excesiv",async()=>{
 await assert.rejects(normalizeStudioImage(Buffer.from("not an image"))); await assert.rejects(normalizeStudioImage(Buffer.alloc(10*1024*1024+1))); await assert.rejects(makeSimulatedImage("3:2",1)); await assert.rejects(makeSimulatedImage("1:1",0));
});

test("referința schimbă imaginea simulată fără un furnizor extern",async()=>{
 const reference=await makeSimulatedImage("1:1",1); const without=await makeSimulatedImage("4:5",2); const withRef=await makeSimulatedImage("4:5",2,reference.bytes); assert.notDeepEqual(withRef.bytes,without.bytes); assert.equal(withRef.width,256); assert.equal(withRef.height,320);
});