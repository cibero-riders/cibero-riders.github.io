import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { normalizeStudioImage } from "@/lib/reach/post-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const bucket = "reach-media";
const category = "post-ready-v1";

async function authorize() {
  const access = await getReachAdmin();
  if (!access) return { error: NextResponse.json({error:"Autentificare necesară."},{status:401}) };
  if (access.kind !== "admin") return { error: NextResponse.json({error:"Acces interzis."},{status:403}) };
  return { access };
}
export async function GET() {
  const auth = await authorize(); if (auth.error) return auth.error;
  const result = await auth.access.supabase.from("reach_content").select("id,title,body,storage_path,updated_at").eq("category",category).order("updated_at",{ascending:false}).limit(30);
  if (result.error) return NextResponse.json({error:"Drafturile nu sunt disponibile."},{status:503});
  return NextResponse.json({posts:result.data.map(row=>({id:row.id,brief:row.title,caption:row.body ?? "",hasImage:!!row.storage_path,updatedAt:row.updated_at}))});
}
export async function POST(request:Request) {
  const auth = await authorize(); if (auth.error) return auth.error;
  try {
    const rawLength=request.headers.get("content-length");
    if (rawLength && (!/^\d+$/.test(rawLength) || Number(rawLength)>3_200_000)) return NextResponse.json({error:"Fișierul este prea mare."},{status:413});
    if(!request.body) throw Error("Cerere invalidă.");
    const reader=request.body.getReader(), chunks:Uint8Array[]=[]; let total=0;
    try { while(true) { const part=await reader.read(); if(part.done) break; total+=part.value.byteLength; if(total>3_200_000) { await reader.cancel(); return NextResponse.json({error:"Fișierul este prea mare."},{status:413}); } chunks.push(part.value); } }
    finally { reader.releaseLock(); }
    const bytes=Buffer.concat(chunks,total);
    const form=await new Request("http://localhost",{method:"POST",headers:{"Content-Type":request.headers.get("content-type")||""},body:bytes}).formData();
    if ([...form.keys()].some(key=>!["id","brief","caption","image"].includes(key)) || ["id","brief","caption","image"].some(key=>form.getAll(key).length>1)) throw Error("Cerere invalidă.");
    const id=form.get("id"), brief=form.get("brief"), caption=form.get("caption"), image=form.get("image");
    if(typeof id!=="string" || !uuid.test(id) || typeof brief!=="string" || brief.trim().length<2 || brief.trim().length>200 || typeof caption!=="string" || caption.length>6000 || (image!==null && (!(image instanceof File) || image.size<1 || image.size>3_000_000 || !["image/png","image/jpeg","image/webp"].includes(image.type)))) throw Error("Date invalide.");
    const current=await auth.access.supabase.from("reach_content").select("id,category,storage_path").eq("id",id).maybeSingle();
    if(current.error || (current.data && current.data.category!==category)) throw Error("Draft indisponibil.");
    let path=current.data?.storage_path ?? null;
    if(image instanceof File) {
      const normalized=await normalizeStudioImage(Buffer.from(await image.arrayBuffer()));
      if(normalized.bytes.length>4_000_000) throw Error("Imaginea procesată este prea mare.");
      path=`post-ready/${id}/${crypto.randomUUID()}.png`;
      const upload=await auth.access.supabase.storage.from(bucket).upload(path,normalized.bytes,{contentType:"image/png",upsert:false});
      if(upload.error) throw Error("Imaginea nu a putut fi salvată.");
    }
    const row={id,title:brief.trim(),body:caption,category,content_type:path?"image":"text",storage_path:path};
    const saved=await auth.access.supabase.from("reach_content").upsert(row,{onConflict:"id"}).select("id").single();
    if(saved.error || !saved.data) throw Error("Draftul nu a putut fi salvat.");
    return NextResponse.json({id,hasImage:!!path});
  } catch { return NextResponse.json({error:"Draftul sau imaginea nu au putut fi salvate. Verifică datele și încearcă din nou."},{status:400}); }
}
