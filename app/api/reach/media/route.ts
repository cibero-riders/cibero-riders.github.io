import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { planCreative } from "@/lib/reach/creative-intelligence";
import { makeSimulatedImage, normalizeStudioImage, type SimulatedRatio } from "@/lib/reach/media-simulation";
import { beginMediaBatch, estimateMediaCredits, type MediaRatio } from "@/lib/reach/media-pricing";
import { createMediaLedger } from "@/lib/reach/media-ledger";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const bucket = "reach-studio-private";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function canonical(value: unknown): string { if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`; if (value && typeof value === "object") return `{${Object.entries(value).sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`; return JSON.stringify(value); }
function isolatedSimulation() {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://invalid.invalid");
  return process.env.REACH_MEDIA_SIMULATED_ENABLED === "true" && process.env.CI === "true" && process.env.NODE_ENV !== "production" && url.origin === "http://127.0.0.1:54321" && url.pathname === "/" && !url.search && !url.hash && !url.username && !url.password;
}
async function authorised() {
  const access = await getReachAdmin();
  if (!access) return { error: NextResponse.json({ error: "Autentificare necesară." }, { status: 401 }) };
  if (access.kind !== "admin") return { error: NextResponse.json({ error: "Acces interzis." }, { status: 403 }) };
  if (!isolatedSimulation()) return { error: NextResponse.json({ error: "Studio simulat indisponibil în acest mediu." }, { status: 503 }) };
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
    return NextResponse.json({ sessions: result });
  } catch { return NextResponse.json({ error: "Istoricul imaginilor este indisponibil." }, { status: 503 }); }
}
export async function POST(request: Request) {
  const auth = await authorised(); if (auth.error) return auth.error;
  try {
    const raw = await request.text(); if (raw.length > 12000) return NextResponse.json({ error: "Cerere prea mare." }, { status: 413 });
    const body: unknown = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw Error("invalid");
    const value = body as Record<string, unknown>;
    if (Object.keys(value).sort().join(",") !== "action,creative,requestKey" || typeof value.requestKey !== "string" || !uuid.test(value.requestKey) || !value.creative || typeof value.creative !== "object" || Array.isArray(value.creative)) throw Error("invalid");
    const creative = value.creative as Record<string, unknown>;
    if (creative.approvedContext !== "") throw Error("invalid");
    const plan = planCreative(creative);
    if (value.action !== "preview" && value.action !== "simulate") throw Error("invalid");
    const credits = estimateMediaCredits({ prompt: "preview", ratio: plan.ratio as MediaRatio, quality: "low", count: plan.variants.length, references: [] });
    if (value.action === "preview") return NextResponse.json({ plan, estimatedCredits: credits, simulatedCost: 0 });
    const configuration = { creative, plan, provider: "simulated" };
    const db = createAdminClient();
    const created = await db.from("reach_media_sessions").insert({ request_key: value.requestKey, created_by: auth.access.user.id, mode: "simulated", status: "processing", configuration }).select("id").single();
    if (created.error) {
      if (created.error.code !== "23505") throw created.error;
      const existing = await auth.access.supabase.from("reach_media_sessions").select("id,created_by,configuration,status").eq("request_key", value.requestKey).single();
      if (existing.error || !existing.data || existing.data.created_by !== auth.access.user.id || canonical(existing.data.configuration) !== canonical(configuration)) return NextResponse.json({ error: "Identificator deja folosit pentru altă cerere." }, { status: 409 });
      return NextResponse.json({ id: existing.data.id, status: existing.data.status, resumed: true });
    }
    // Only the isolated, explicitly enabled simulation may exercise this ledger.
    // No Runway client or paid call is constructed in this endpoint.
    let financialJobId: string;
    try {
      const ledger = createMediaLedger(db, auth.access.user.id);
      const simulated = await beginMediaBatch({ prompt: String(creative.concept), ratio: plan.ratio, quality: "low", count: plan.variants.length, references: [] }, value.requestKey, ledger, { submit: async () => crypto.randomUUID() });
      financialJobId = simulated.batchId;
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
      const result = await makeSimulatedImage(plan.ratio as SimulatedRatio, variant.index);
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
