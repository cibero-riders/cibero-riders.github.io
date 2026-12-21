import { test } from "node:test";
import assert from "node:assert/strict";
import { isCanonicalReachDeployment } from "../lib/reach/deployment-policy.ts";
test("live is restricted to the canonical Vercel preview branch",()=>{const canonical={VERCEL:"1",VERCEL_ENV:"preview",VERCEL_GIT_COMMIT_REF:"feature/cibero-reach"};assert.equal(isCanonicalReachDeployment(canonical),true);for(const candidate of [{...canonical,VERCEL_GIT_COMMIT_REF:"codex/creative-flow-001"},{...canonical,VERCEL_ENV:"production"},{...canonical,VERCEL_GIT_COMMIT_REF:undefined},{}]) assert.equal(isCanonicalReachDeployment(candidate),false);});
