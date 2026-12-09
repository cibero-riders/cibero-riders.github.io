import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { isReachMediaLocalSimulation } from "@/lib/reach/media-environment";
import { planCreative } from "@/lib/reach/creative-intelligence";
import { makeSimulatedImage, normalizeStudioImage, type SimulatedRatio } from "@/lib/reach/media-simulation";
import { resumeMediaVariant } from "@/lib/reach/media-variant-recovery";
import { runwayAdapter } from "@/lib/reach/media-pricing";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const bucket="reach-studio-private";
export async function POST(request:Request) {
  const access=await getReachAdmin();
  if(!access) return NextResponse.json({error:"Autentificare necesară."},{status:401});
  if(access.kind!=="admin") return NextResponse.json({error:"Acces interzis."},{status:403});
  if(!isReachMediaLocalSimulation(process.env)) return NextResponse.json({error:"Simularea nu este disponibilă."},{status:503});
  let claimed=false; let sessionId=""; const db=createAdminClient();
  try {
    const text=await request.text(); if(text.length>200) throw Error("Cerere invalidă");
    const body:unknown=JSON.parse(text);
    if(!body || typeof body!=="object" || Array.isArray(body) || Object.keys(body).join(",")!=="sessionId" || typeof (body as {sessionId?:unknown}).sessionId!=="string" || !uuid.test((body as {sessionId:string}).sessionId)) throw Error("Cerere invalidă");
    sessionId=(body as {sessionId:string}).sessionId;
    const session=await access.supabase.from("reach_media_sessions").select("id,mode,status,configuration,financial_job_id").eq("id",sessionId).single();
    if(session.error || !session.data || session.data.mode!=="simulated" || session.data.status!=="partial") return NextResponse.json({error:"Sesiunea nu poate fi recuperată."},{status:409});
    const config=session.data.configuration as {creative?:unknown;referenceIds?:unknown};
    const plan=planCreative(config.creative);
    if(!Array.isArray(config.referenceIds) || config.referenceIds.length>3 || !config.referenceIds.every(id=>typeof id==="string" && uuid.test(id))) throw Error("Referințe invalide");
    let firstReference:Buffer|undefined;
    if(config.referenceIds.length) {
      const ref=await access.supabase.from("reach_media_references").select("storage_path").eq("id",config.referenceIds[0]).single();
      if(ref.error || !ref.data) throw Error("Referință indisponibilă");
      const stored=await db.storage.from(bucket).download(ref.data.storage_path);
      if(stored.error || !stored.data || stored.data.size>700000) throw Error("Referință indisponibilă");
      firstReference=(await normalizeStudioImage(Buffer.from(await stored.data.arrayBuffer()))).bytes;
    }
    const claim=await db.rpc("claim_reach_media_simulated_recovery",{p_session:sessionId});
    if(claim.error || claim.data!==true) return NextResponse.json({error:"Recuperarea este deja în curs sau nu este permisă."},{status:409});
    claimed=true;
    const rows=await access.supabase.from("reach_media_assets").select("variant_index,storage_path,width,height").eq("session_id",sessionId);
    if(rows.error) throw rows.error;
    const present=new Map((rows.data||[]).map(row=>[row.variant_index,row]));
    if(typeof session.data.financial_job_id!=="string") throw Error("Registrul nu este disponibil.");
    const tasks=await access.supabase.from("reach_media_tasks").select("variant_index,provider_task_id").eq("job_id",session.data.financial_job_id);
    if(tasks.error) throw tasks.error;
    for(const variant of plan.variants) {
      const existingAsset=present.get(variant.index);
      if(existingAsset) {
        // A crash can occur after inserting the asset but before recording its
        // outcome. Verify the private object before repairing task metadata.
        const existing=await db.storage.from(bucket).download(existingAsset.storage_path);
        if(existing.error || !existing.data || existing.data.size<1 || existing.data.size>10*1024*1024) throw Error("Fișierul salvat nu este disponibil.");
        const verified=await normalizeStudioImage(Buffer.from(await existing.data.arrayBuffer()));
        if(verified.width!==existingAsset.width || verified.height!==existingAsset.height) throw Error("Dimensiunile fișierului sunt invalide.");
        const recorded=await db.rpc("record_reach_media_result",{p_job:session.data.financial_job_id,p_index:variant.index,p_status:"stored"});
        if(recorded.error) throw recorded.error;
        continue;
      }
      const task=(tasks.data||[]).find(item=>item.variant_index===variant.index);
      if(!task || typeof task.provider_task_id!=="string") throw Error("Varianta nu are identificator.");
      // Exercise the real read-only provider parser against an injected mock.
      // It accepts only this saved task and never accesses the network or a key.
      const taskId=task.provider_task_id;
      const provider=runwayAdapter({enabled:true,key:"ci-mock-only",fetch:async (url,init)=>{
        if(url!==`https://api.dev.runwayml.com/v1/tasks/${taskId}` || init?.method!=="GET") throw Error("Verificare simulată invalidă.");
        return Response.json({id:taskId,status:"SUCCEEDED",output:["simulation"]});
      }});
      const status=await resumeMediaVariant(task.provider_task_id, {
        claimPoll:async()=>{ const result=await db.rpc("claim_reach_media_poll",{p_job:session.data.financial_job_id,p_index:variant.index}); if(result.error || typeof result.data!=="boolean") throw Error("Verificarea nu este disponibilă."); return result.data; },
        poll:provider.poll,
        retrieve:async()=>normalizeStudioImage((await makeSimulatedImage(plan.ratio as SimulatedRatio,variant.index,firstReference)).bytes),
        store:async normalized=>{
          const path=`${sessionId}/${variant.index}.png`;
          const uploaded=await db.storage.from(bucket).upload(path,normalized.bytes,{contentType:"image/png",upsert:false});
          if(uploaded.error) {
            const existing=await db.storage.from(bucket).download(path);
            if(existing.error || !existing.data || existing.data.size!==normalized.bytes.length || !Buffer.from(await existing.data.arrayBuffer()).equals(normalized.bytes)) throw Error("Fișierul nu poate fi recuperat.");
          }
          const asset=await db.from("reach_media_assets").insert({session_id:sessionId,variant_index:variant.index,storage_path:path,width:normalized.width,height:normalized.height});
          if(asset.error) throw asset.error;
        },
        record:async status=>{ const result=await db.rpc("record_reach_media_result",{p_job:session.data.financial_job_id,p_index:variant.index,p_status:status}); if(result.error) throw result.error; },
      });
      if(status!=="stored") throw Error("Varianta nu a fost stocată.");
    }
    const update=await db.from("reach_media_sessions").update({status:"completed"}).eq("id",sessionId).eq("status","processing");
    if(update.error) throw update.error;
    return NextResponse.json({status:"completed"});
  } catch {
    if(claimed) await db.from("reach_media_sessions").update({status:"partial"}).eq("id",sessionId).eq("status","processing");
    return NextResponse.json({error:"Recuperarea nu a putut fi finalizată."},{status:503});
  }
}
