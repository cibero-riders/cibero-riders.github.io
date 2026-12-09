import test from "node:test";
import assert from "node:assert/strict";
import { resumeMediaVariant } from "../lib/reach/media-variant-recovery.ts";
const id="497f6eca-6276-4993-bfeb-53cbbbba6f08";
test("recuperarea folosește doar polling și salvează rezultatul",async()=>{
 const calls=[]; const result=await resumeMediaVariant(id,{claimPoll:async()=>true,poll:async()=>{calls.push("poll");return {status:"succeeded",outputs:["fictiv"]}},retrieve:async()=>{calls.push("retrieve");return new Uint8Array([1])},store:async()=>calls.push("store"),record:async s=>calls.push(s)});
 assert.equal(result,"stored"); assert.deepEqual(calls,["poll","retrieve","store","stored"]);
});
test("eroarea de stocare rămâne recuperabilă și eșecul nu presupune rambursare",async()=>{
 let record=""; const common={claimPoll:async()=>true,retrieve:async()=>{throw Error("offline")},store:async()=>{},record:async s=>{record=s}};
 assert.equal(await resumeMediaVariant(id,{...common,poll:async()=>({status:"succeeded",outputs:["fictiv"]})}),"storage_failed"); assert.equal(record,"storage_failed");
 assert.equal(await resumeMediaVariant(id,{...common,poll:async()=>({status:"failed",outputs:[]})}),"provider_failed"); assert.equal(record,"provider_failed");
});
test("timeout-ul la verificarea statusului este marcat incert",async()=>{
 let record=""; const status=await resumeMediaVariant(id,{claimPoll:async()=>true,poll:async()=>{throw Error("timeout")},retrieve:async()=>0,store:async()=>{},record:async s=>{record=s}}); assert.equal(status,"status_unknown"); assert.equal(record,"status_unknown");
});

test("o salvare eșuată poate fi reluată cu același task fără o nouă trimitere",async()=>{
 const calls=[]; let first=true;
 const deps={claimPoll:async()=>true,poll:async task=>{calls.push(["poll",task]);return {status:"succeeded",outputs:["fictiv"]}},retrieve:async()=>new Uint8Array([1]),store:async()=>{if(first){first=false;throw Error("storage offline")}},record:async status=>calls.push(["record",status])};
 assert.equal(await resumeMediaVariant(id,deps),"storage_failed");
 assert.equal(await resumeMediaVariant(id,deps),"stored");
 assert.deepEqual(calls,[["poll",id],["record","storage_failed"],["poll",id],["record","stored"]]);
});

test("verificările prea dese nu apelează furnizorul",async()=>{
 let calls=0; const result=await resumeMediaVariant(id,{claimPoll:async()=>false,poll:async()=>{calls++;return {status:"running",outputs:[]}},retrieve:async()=>0,store:async()=>{},record:async()=>{}}); assert.equal(result,"rate_limited"); assert.equal(calls,0);
});
