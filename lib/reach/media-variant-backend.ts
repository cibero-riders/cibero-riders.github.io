import type { MediaLedger, MediaRequest } from "./media-pricing";
import type { PlannedVariant, VariantDependencies } from "./media-variant-orchestrator";
type RpcClient = { rpc(name: string, args: Record<string, unknown>): PromiseLike<{data:unknown;error:unknown}> };
type Provider = { submitVariant(input: MediaRequest, variants: PlannedVariant[], index: number, jobId: string): Promise<string> };
/** Backend wiring only. Authorization, environment isolation and live enablement are caller responsibilities. */
export function createMediaVariantDependencies(client: RpcClient, ledger: MediaLedger, requestKey: string, estimate: (input:MediaRequest)=>number, provider:Provider): VariantDependencies<MediaRequest> {
  async function rpc(name:string,args:Record<string,unknown>) { const result=await client.rpc(name,args); if(result.error) throw Error("Operația financiară multimedia a eșuat."); return result.data; }
  return {
    reserve: async input => { const result=await ledger.reserveAndClaim(requestKey,input,estimate(input)); return {jobId:result.batchId,shouldSubmit:result.shouldSubmit}; },
    prepare: async (jobId,variants) => { await rpc("prepare_reach_media_tasks",{p_job:jobId,p_plan:variants}); },
    claim: async (jobId,index) => { const result=await rpc("claim_reach_media_task",{p_job:jobId,p_index:index}); if(typeof result!=="boolean") throw Error("Răspuns invalid din registru."); return result; },
    submit: (input,variants,index,jobId) => provider.submitVariant(input,variants,index,jobId),
    submitted: async (jobId,index,taskId) => { await rpc("finish_reach_media_task",{p_job:jobId,p_index:index,p_status:"submitted",p_provider_task:taskId}); },
    unknown: async (jobId,index) => { await rpc("finish_reach_media_task",{p_job:jobId,p_index:index,p_status:"unknown_cost",p_provider_task:null}); },
  };
}
