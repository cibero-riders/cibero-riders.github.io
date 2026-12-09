import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { isReachMediaLocalSimulation } from "@/lib/reach/media-environment";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function POST(request:Request) {
  const access=await getReachAdmin();
  if(!access) return NextResponse.json({error:"Autentificare necesară."},{status:401});
  if(access.kind!=="admin") return NextResponse.json({error:"Acces interzis."},{status:403});
  if(!isReachMediaLocalSimulation(process.env)) return NextResponse.json({error:"Simularea nu este disponibilă."},{status:503});
  try {
    const text=await request.text(); if(text.length>200) throw Error("Cerere invalidă"); const body:unknown=JSON.parse(text);
    if(!body || typeof body!=="object" || Array.isArray(body) || Object.keys(body).sort().join(",")!=="assetId,sessionId") throw Error("Cerere invalidă");
    const {assetId,sessionId}=body as Record<string,unknown>;
    if(typeof assetId!=="string" || typeof sessionId!=="string" || !uuid.test(assetId) || !uuid.test(sessionId)) throw Error("Cerere invalidă");
    const visible=await access.supabase.from("reach_media_sessions").select("id").eq("id",sessionId).maybeSingle();
    if(visible.error || !visible.data) return NextResponse.json({error:"Sesiune indisponibilă."},{status:404});
    const result=await createAdminClient().rpc("select_reach_media_asset",{p_session:sessionId,p_asset:assetId});
    if(result.error) return NextResponse.json({error:"Imaginea nu aparține sesiunii."},{status:400});
    return NextResponse.json({ok:true});
  } catch { return NextResponse.json({error:"Selecția nu a putut fi salvată."},{status:400}); }
}
