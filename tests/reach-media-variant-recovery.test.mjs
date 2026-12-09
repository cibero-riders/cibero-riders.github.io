import test from "node:test";
import assert from "node:assert/strict";
import { resumeMediaVariant } from "../lib/reach/media-variant-recovery.ts";
const id="497f6eca-6276-4993-bfeb-53cbbbba6f08";
test("recuperarea folosește doar polling și salvează rezultatul",async()=>{
 const calls=[]; const result=await resumeMediaVariant(id,{poll:async()=>{calls.push("poll");return {status:"succeeded",outputs:["fictiv"]}},retrieve:async()=>{calls.push("retrieve");return new Uint8Array([1])},store:async()=>calls.push("store"),record:async s=>calls.push(s)});
 assert.equal(result,"stored"); assert.deepEqual(calls,["poll","retrieve","store","stored"]);
});
test("eroarea de stocare rămâne recuperabilă și eșecul nu presupune rambursare",async()=>{
 let record=""; const common={retrieve:async()=>{throw Error("offline")},store:async()=>{},record:async s=>{record=s}};
 assert.equal(await resumeMediaVariant(id,{...common,poll:async()=>({status:"succeeded",outputs:["fictiv"]})}),"storage_failed"); assert.equal(record,"storage_failed");
 assert.equal(await resumeMediaVariant(id,{...common,poll:async()=>({status:"failed",outputs:[]})}),"provider_failed"); assert.equal(record,"provider_failed");
});
test("timeout-ul la verificarea statusului este marcat incert",async()=>{
 let record=""; const status=await resumeMediaVariant(id,{poll:async()=>{throw Error("timeout")},retrieve:async()=>0,store:async()=>{},record:async s=>{record=s}}); assert.equal(status,"status_unknown"); assert.equal(record,"status_unknown");
});
