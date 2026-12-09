import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { exportPostImage } from "@/lib/reach/post-export";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request:Request) {
  const access=await getReachAdmin();
  if(!access) return NextResponse.json({error:"Autentificare necesară."},{status:401});
  if(access.kind!=="admin") return NextResponse.json({error:"Acces interzis."},{status:403});
  const url=new URL(request.url), id=url.searchParams.get("id");
  if(!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({error:"Draft invalid."},{status:400});
  try {
    const row=await access.supabase.from("reach_content").select("storage_path").eq("id",id).eq("category","post-ready-v1").single();
    if(row.error || !row.data?.storage_path) throw Error();
    const image=await access.supabase.storage.from("reach-media").download(row.data.storage_path);
    if(image.error || !image.data || image.data.size>10*1024*1024) throw Error();
    const mode=url.searchParams.get("mode") ?? "original";
    if (!["contain","cover","original"].includes(mode)) return NextResponse.json({error:"Mod invalid."},{status:400});
    const format=url.searchParams.get("format") ?? "4:5";
    if (!["4:5","9:16","1:1"].includes(format)) return NextResponse.json({error:"Format invalid."},{status:400});
    const bytes=await exportPostImage(Buffer.from(await image.data.arrayBuffer()),mode,format);
    const cropped={bytes};
    if(cropped.bytes.length>4_000_000) return NextResponse.json({error:"Exportul depășește limita. Alege o imagine mai mică."},{status:413});
    return new Response(new Uint8Array(cropped.bytes),{headers:{"Content-Type":"image/png","Cache-Control":"private, no-store","Content-Disposition":url.searchParams.get("download")==="1"?'attachment; filename="cibero-postare.png"':"inline"}});
  } catch { return NextResponse.json({error:"Imaginea nu este disponibilă."},{status:404}); }
}
