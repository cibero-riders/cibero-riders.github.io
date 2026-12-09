/** Poll/retrieve only; no code path in this function creates a provider task. */
export async function resumeMediaVariant<T>(taskId: string, deps: {
  claimPoll: ()=>Promise<boolean>;
  poll: (taskId:string)=>Promise<{status:"pending"|"running"|"succeeded"|"failed";outputs:string[]}>;
  retrieve: (url:string)=>Promise<T>;
  store: (data:T)=>Promise<void>;
  record: (status:"stored"|"storage_failed"|"provider_failed"|"status_unknown")=>Promise<void>;
}) {
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(taskId)) throw Error("Identificator invalid.");
  if (!await deps.claimPoll()) return "rate_limited" as const;
  let result: Awaited<ReturnType<typeof deps.poll>>;
  try { result=await deps.poll(taskId); } catch { await deps.record("status_unknown"); return "status_unknown" as const; }
  if(result.status==="pending" || result.status==="running") return result.status;
  if(result.status==="failed") { await deps.record("provider_failed"); return "provider_failed" as const; }
  if(result.outputs.length!==1) { await deps.record("status_unknown"); throw Error("Rezultat ambiguu."); }
  try { const data=await deps.retrieve(result.outputs[0]); await deps.store(data); }
  catch { await deps.record("storage_failed"); return "storage_failed" as const; }
  await deps.record("stored"); return "stored" as const;
}
