import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { isReachMediaLocalSimulation } from "@/lib/reach/media-environment";
import { cropStudioImage, cropRatios, type CropRatio } from "@/lib/reach/media-crop";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(request:Request) {
  const access=await getReachAdmin();
  if(!access) return NextResponse.json({error:"Autentificare necesară."},{status:401});
  if(access.kind!=="admin") return NextResponse.json({error:"Acces interzis."},{status:403});
  if(!isReachMediaLocalSimulation(process.env)) return NextResponse.json({error:"Simularea nu este disponibilă."},{status:503});
  try {
    const query=new URL(request.url).searchParams, assetId=query.get("asset"), ratio=query.get("ratio");
    if([...query.keys()].sort().join(",")!=="asset,ratio" || !assetId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(assetId) || !ratio || !Object.hasOwn(cropRatios,ratio)) throw Error("Parametri invalizi");
    const asset=await access.supabase.from("reach_media_assets").select("storage_path").eq("id",assetId).single();
    if(asset.error || !asset.data) return NextResponse.json({error:"Imagine indisponibilă."},{status:404});
    const stored=await createAdminClient().storage.from("reach-studio-private").download(asset.data.storage_path);
    if(stored.error || !stored.data || stored.data.size>10*1024*1024) throw Error("Imagine indisponibilă");
    const result=await cropStudioImage(Buffer.from(await stored.data.arrayBuffer()),ratio as CropRatio);
    return new Response(new Uint8Array(result.bytes),{headers:{"Content-Type":"image/png","Content-Disposition":"attachment; filename=\"cibero-simulare.png\"","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  } catch { return NextResponse.json({error:"Exportul nu a putut fi efectuat."},{status:400}); }
}
