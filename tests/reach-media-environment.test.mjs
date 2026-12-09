import test from "node:test";
import assert from "node:assert/strict";
import { isReachMediaLocalSimulation } from "../lib/reach/media-environment.ts";
const safe={CI:"true",NODE_ENV:"development",NEXT_PUBLIC_SUPABASE_URL:"http://127.0.0.1:54321",REACH_MEDIA_SIMULATED_ENABLED:"true"};
test("simularea este limitată la Supabase local CI",()=>{
 assert.equal(isReachMediaLocalSimulation(safe),true);
 for(const c of [{CI:"false"},{NODE_ENV:"production"},{REACH_MEDIA_SIMULATED_ENABLED:"false"},{NEXT_PUBLIC_SUPABASE_URL:"https://example.com"},{NEXT_PUBLIC_SUPABASE_URL:"http://127.0.0.1:54321/?other=1"},{NEXT_PUBLIC_SUPABASE_URL:"invalid"}]) assert.equal(isReachMediaLocalSimulation({...safe,...c}),false);
});
