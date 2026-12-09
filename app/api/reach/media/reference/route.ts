import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { isReachMediaLocalSimulation } from "@/lib/reach/media-environment";
import { normalizeStudioImage } from "@/lib/reach/media-simulation";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 });
  if (access.kind !== "admin") return NextResponse.json({ error: "Acces interzis." }, { status: 403 });
  if (!isReachMediaLocalSimulation(process.env)) return NextResponse.json({ error: "Simularea nu este disponibilă." }, { status: 503 });
  try {
    const length = Number(request.headers.get("content-length"));
    if (!Number.isSafeInteger(length) || length < 1 || length > 700_000) return NextResponse.json({ error: "Fișier prea mare sau dimensiune necunoscută." }, { status: 413 });
    const contentType = request.headers.get("content-type") || "";
    const raw = Buffer.from(await request.arrayBuffer());
    if (raw.length !== length) throw Error("Dimensiune invalidă");
    const db = createAdminClient();
    let source = raw; let rightsBasis = "operator_confirmed";
    if (contentType === "application/json") {
      rightsBasis = "generated_asset";
      if (raw.length > 200) throw Error("Cerere invalidă");
      const body: unknown = JSON.parse(raw.toString("utf8"));
      if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).join(",") !== "assetId" || typeof (body as {assetId?:unknown}).assetId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test((body as {assetId:string}).assetId)) throw Error("Cerere invalidă");
      const asset = await access.supabase.from("reach_media_assets").select("storage_path").eq("id", (body as {assetId:string}).assetId).single();
      if (asset.error || !asset.data) throw Error("Imagine indisponibilă");
      const downloaded = await db.storage.from("reach-studio-private").download(asset.data.storage_path);
      if (downloaded.error || !downloaded.data || downloaded.data.size > 700_000) throw Error("Imagine indisponibilă");
      source = Buffer.from(await downloaded.data.arrayBuffer());
    } else if (!["image/png","image/jpeg","image/webp"].includes(contentType) || request.headers.get("X-Reach-Rights") !== "confirmed") throw Error("Tip invalid sau drepturi neconfirmate");
    const result = await normalizeStudioImage(source);
    if (result.bytes.length > 700_000) throw Error("Imaginea procesată este prea mare.");
    const id = crypto.randomUUID(); const path = `references/${id}.png`;
    const upload = await db.storage.from("reach-studio-private").upload(path, result.bytes, { contentType: "image/png", upsert: false });
    if (upload.error) throw upload.error;
    const record = await db.from("reach_media_references").insert({ id, created_by: access.user.id, rights_basis: rightsBasis, storage_path: path, width: result.width, height: result.height });
    if (record.error) { await db.storage.from("reach-studio-private").remove([path]); throw record.error; }
    const signed = await db.storage.from("reach-studio-private").createSignedUrl(path, 120);
    if (signed.error || !signed.data?.signedUrl) throw Error("Referința nu poate fi previzualizată.");
    return NextResponse.json({ id, width: result.width, height: result.height, url: signed.data.signedUrl });
  } catch { return NextResponse.json({ error: "Imaginea de referință nu a putut fi importată." }, { status: 400 }); }
}
