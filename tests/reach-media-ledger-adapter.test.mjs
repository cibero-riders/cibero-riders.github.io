import test from "node:test";
import assert from "node:assert/strict";
import { createMediaLedger } from "../lib/reach/media-ledger.ts";
const user="00000000-0000-4000-8000-000000000001", request="00000000-0000-4000-8000-000000000010";
const input={prompt:"Test",ratio:"1:1",quality:"low",count:2,references:["data:image/png;base64,AAAA"]};
test("adaptorul stochează amprente, nu conținutul imaginilor",async()=>{
 let args; const db={rpc:async (name,a)=>{assert.equal(name,"reserve_reach_media_job"); args=a; return {data:[{job_id:"job",should_submit:true}],error:null}}};
 const result=await createMediaLedger(db,user).reserveAndClaim(request,input,10);
 assert.deepEqual(result,{batchId:"job",shouldSubmit:true});
 assert.equal(args.p_user,user); assert.equal(args.p_configuration.referenceHashes[0].length,64); assert.equal(JSON.stringify(args).includes("base64"),false);
});
test("erorile și răspunsurile invalide blochează circuitul",async()=>{
 for(const value of [{data:null,error:{code:"denied"}},{data:[],error:null},{data:[{job_id:"job",should_submit:null}],error:null}]) await assert.rejects(createMediaLedger({rpc:async()=>value},user).reserveAndClaim(request,input,10));
});
