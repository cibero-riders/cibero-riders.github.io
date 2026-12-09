import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { planCreative } from "@/lib/reach/creative-intelligence";
import { makeSimulatedImage, normalizeStudioImage, type SimulatedRatio } from "@/lib/reach/media-simulation";
import { estimateMediaCredits, type MediaQuality, type MediaRatio } from "@/lib/reach/media-pricing";
import { createMediaLedger } from "@/lib/reach/media-ledger";
import { isReachMediaLocalSimulation } from "@/lib/reach/media-environment";
import { submitVariantBatch } from "@/lib/reach/media-variant-orchestrator";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const bucket = "reach-studio-private";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function canonical(value: unknown): string { if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`; if (value && typeof value === "object") return `{${Object.entries(value).sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`; return JSON.stringify(value); }
async function authorised() {
  const access = await getReachAdmin();
  if (!access) return { error: NextResponse.json({ error: "Autentificare necesară." }, { status: 401 }) };
  if (access.kind !== "admin") return { error: NextResponse.json({ error: "Acces interzis." }, { status: 403 }) };
  if (!isReachMediaLocalSimulation(process.env)) return { error: NextResponse.json({ error: "Studio simulat indisponibil în acest mediu." }, { status: 503 }) };
  return { access };
}
export async function GET() {
  const auth = await authorised(); if (auth.error) return auth.error;
  try {
    const db = createAdminClient();
    const { data: sessions, error } = await auth.access.supabase.from("reach_media_sessions").select("id,status,configuration,created_at,reach_media_assets(id,variant_index,storage_path,width,height)").eq("mode", "simulated").order("created_at", { ascending: false }).limit(20);
    if (error) throw error;
    const result = await Promise.all((sessions ?? []).map(async (session) => {
      const assets = await Promise.all((session.reach_media_assets ?? []).map(async (asset: { id: string; variant_index: number; storage_path: string; width: number; height: number }) => {
        const signed = await db.storage.from(bucket).createSignedUrl(asset.storage_path, 120);
        if (signed.error || !signed.data?.signedUrl) throw Error("Accesul la imagine este indisponibil.");
        return { id: asset.id, index: asset.variant_index, width: asset.width, height: asset.height, url: signed.data.signedUrl };
      }));
      return { id: session.id, status: session.status, configuration: session.configuration, createdAt: session.created_at, assets };
    }));
    const references = await auth.access.supabase.from("reach_media_references").select("id,width,height,storage_path").order("created_at", { ascending: false }).limit(20);
    if (references.error) throw references.error;
    const referencePreviews = await Promise.all((references.data ?? []).map(async (item) => {
      const signed = await db.storage.from(bucket).createSignedUrl(item.storage_path, 120);
      if (signed.error || !signed.data?.signedUrl) throw Error("Referința este indisponibilă.");
      return { id:item.id, width:item.width, height:item.height, url:signed.data.signedUrl };
    }));
    return NextResponse.json({ sessions: result, references: referencePreviews });
  } catch { return NextResponse.json({ error: "Istoricul imaginilor este indisponibil." }, { status: 503 }); }
}
export async function POST(request: Request) {
  const auth = await authorised(); if (auth.error) return auth.error;
  try {
    const raw = await request.text(); if (raw.length > 12000) return NextResponse.json({ error: "Cerere prea mare." }, { status: 413 });
    const body: unknown = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw Error("invalid");
    const value = body as Record<string, unknown>;
    if (Object.keys(value).sort().join(",") !== "action,creative,draftId,quality,referenceIds,requestKey" || typeof value.requestKey !== "string" || !uuid.test(value.requestKey) || !value.creative || typeof value.creative !== "object" || Array.isArray(value.creative)) throw Error("invalid");
    if (value.draftId !== null) {
      if (typeof value.draftId !== "string" || !uuid.test(value.draftId)) throw Error("Draft invalid.");
      const draft = await auth.access.supabase.from("reach_ai_generations").select("id").eq("id", value.draftId).maybeSingle();
      if (draft.error || !draft.data) throw Error("Draft indisponibil.");
    }
    if (typeof value.quality !== "string" || !["low","medium","high"].includes(value.quality)) throw Error("Calitate invalidă.");
    const quality = value.quality as MediaQuality;
    const creative = value.creative as Record<string, unknown>;
    if (creative.approvedContext !== "") throw Error("invalid");
    if (!Array.isArray(value.referenceIds) || value.referenceIds.length > 3 || !value.referenceIds.every(id => typeof id === "string" && uuid.test(id)) || new Set(value.referenceIds).size !== value.referenceIds.length) throw Error("Referințe invalide.");
    const referenceIds = value.referenceIds as string[];
    const referencePaths: string[] = [];
    if (referenceIds.length) {
      const references = await auth.access.supabase.from("reach_media_references").select("id,storage_path").in("id", referenceIds);
      if (references.error || references.data?.length !== referenceIds.length) throw Error("Referințe indisponibile.");
      for (const id of referenceIds) { const found = references.data.find(item => item.id === id); if (!found) throw Error("Referință indisponibilă."); referencePaths.push(found.storage_path); }
    }
    const plan = planCreative(creative);
    if (value.action !== "preview" && value.action !== "simulate") throw Error("invalid");
    const credits = estimateMediaCredits({ prompt: "preview", ratio: plan.ratio as MediaRatio, quality, count: plan.variants.length, references: referenceIds.map(() => "data:image/png;base64,AAAA") });
    if (value.action === "preview") return NextResponse.json({ plan, estimatedCredits: credits, simulatedCost: 0 });
    const configuration = { creative, plan, quality, referenceIds, draftId: value.draftId, provider: "simulated" };
    const db = createAdminClient();
    const created = await db.from("reach_media_sessions").insert({ request_key: value.requestKey, created_by: auth.access.user.id, draft_id: value.draftId, mode: "simulated", status: "processing", configuration }).select("id").single();
    if (created.error) {
      if (created.error.code !== "23505") throw created.error;
      const existing = await auth.access.supabase.from("reach_media_sessions").select("id,created_by,configuration,status").eq("request_key", value.requestKey).single();
      if (existing.error || !existing.data || existing.data.created_by !== auth.access.user.id || canonical(existing.data.configuration) !== canonical(configuration)) return NextResponse.json({ error: "Identificator deja folosit pentru altă cerere." }, { status: 409 });
      return NextResponse.json({ id: existing.data.id, status: existing.data.status, resumed: true });
    }
    // Only the isolated, explicitly enabled simulation may exercise this ledger.
    // No Runway client or paid call is constructed in this endpoint.
    let financialJobId: string; let referenceBuffers: Buffer[] = [];
    try {
      const ledger = createMediaLedger(db, auth.access.user.id, "simulated");
      const referenceData = await Promise.all(referencePaths.map(async path => { const result = await db.storage.from(bucket).download(path); if (result.error || !result.data) throw Error("Referință indisponibilă."); const normalized = await normalizeStudioImage(Buffer.from(await result.data.arrayBuffer())); if (normalized.bytes.length > 700_000) throw Error("Referință prea mare."); return `data:image/png;base64,${normalized.bytes.toString("base64")}`; }));
      referenceBuffers = referenceData.map(item => Buffer.from(item.slice("data:image/png;base64,".length), "base64"));
      const financialInput = { prompt: String(creative.concept), ratio: plan.ratio as MediaRatio, quality, count: plan.variants.length, references: referenceData };
      const tasks = plan.variants.map(item => ({ preset: item.preset, version: item.presetVersion, prompt: item.prompt }));
      const simulated = await submitVariantBatch(financialInput, tasks, {
        reserve: async input => { const result = await ledger.reserveAndClaim(value.requestKey as string, input, estimateMediaCredits(input)); return { jobId: result.batchId, shouldSubmit: result.shouldSubmit }; },
        prepare: async (jobId, variants) => { const result = await db.rpc("prepare_reach_media_tasks", { p_job: jobId, p_plan: variants }); if (result.error) throw result.error; },
        claim: async (jobId, index) => { const result = await db.rpc("claim_reach_media_task", { p_job: jobId, p_index: index }); if (result.error) throw result.error; return result.data === true; },
        submit: async () => crypto.randomUUID(), // Simulated only; no external request.
        submitted: async (jobId, index, taskId) => { const result = await db.rpc("finish_reach_media_task", { p_job: jobId, p_index: index, p_status: "submitted", p_provider_task: taskId }); if (result.error) throw result.error; },
        unknown: async (jobId, index) => { const result = await db.rpc("finish_reach_media_task", { p_job: jobId, p_index: index, p_status: "unknown_cost", p_provider_task: null }); if (result.error) throw result.error; },
      });
      financialJobId = simulated.jobId;
      if (simulated.resumed) throw Error("Rezervare existentă fără sesiune finalizată.");
      const settled = await db.rpc("mark_reach_media_job", { p_job: financialJobId, p_status: "reconciled", p_task: null, p_actual: 0 });
      if (settled.error) throw settled.error;
      const linked = await db.from("reach_media_sessions").update({ financial_job_id: financialJobId }).eq("id", created.data.id);
      if (linked.error) throw linked.error;
    } catch {
      await db.from("reach_media_sessions").update({ status: "failed" }).eq("id", created.data.id);
      return NextResponse.json({ error: "Bugetul simulat nu a putut fi verificat." }, { status: 503 });
    }
    let saved = 0;
    for (const variant of plan.variants) {
      const result = await makeSimulatedImage(plan.ratio as SimulatedRatio, variant.index, referenceBuffers[0]);
      const normalized = await normalizeStudioImage(result.bytes);
      const path = `${created.data.id}/${variant.index}.png`;
      const uploaded = await db.storage.from(bucket).upload(path, normalized.bytes, { contentType: "image/png", upsert: false });
      if (uploaded.error) break;
      const asset = await db.from("reach_media_assets").insert({ session_id: created.data.id, variant_index: variant.index, storage_path: path, width: normalized.width, height: normalized.height });
      if (asset.error) break;
      saved++;
    }
    const status = saved === plan.variants.length ? "completed" : saved > 0 ? "partial" : "failed";
    const updated = await db.from("reach_media_sessions").update({ status }).eq("id", created.data.id);
    if (updated.error) throw updated.error;
    return NextResponse.json({ id: created.data.id, status, resumed: false });
  } catch { return NextResponse.json({ error: "Cererea simulată nu a putut fi finalizată." }, { status: 400 }); }
}
