import test from "node:test";
import assert from "node:assert/strict";
import { createMediaVariantDependencies } from "../lib/reach/media-variant-backend.ts";
import { submitVariantBatch } from "../lib/reach/media-variant-orchestrator.ts";
const variants=[{preset:"a",version:"1",prompt:"unu"},{preset:"b",version:"1",prompt:"doi"}];
test("backendul conectează operațiile RPC în ordinea corectă",async()=>{
 const calls=[]; const client={rpc:async(name,args)=>{calls.push([name,args]);return {data:name==="claim_reach_media_task"?true:null,error:null}}};
 const ledger={reserveAndClaim:async(_key,_input,credits)=>{calls.push(["reserve",credits]);return {batchId:"job",shouldSubmit:true}}};
 const provider={submitVariant:async(_input,_variants,index)=>{calls.push(["provider",index]);return `task${index}`}};
 const deps=createMediaVariantDependencies(client,ledger,"key",()=>10,provider);
 await submitVariantBatch({},variants,deps);
 assert.deepEqual(calls.map(x=>x[0]),["reserve","prepare_reach_media_tasks","claim_reach_media_task","provider","finish_reach_media_task","claim_reach_media_task","provider","finish_reach_media_task"]);
});
test("un claim invalid nu apelează furnizorul",async()=>{
 let calls=0; const client={rpc:async name=>({data:name==="claim_reach_media_task"?null:null,error:null})};
 const ledger={reserveAndClaim:async()=>({batchId:"job",shouldSubmit:true})};
 const deps=createMediaVariantDependencies(client,ledger,"key",()=>10,{submitVariant:async()=>{calls++;return "task"}});
 await assert.rejects(submitVariantBatch({},variants,deps)); assert.equal(calls,0);
});
