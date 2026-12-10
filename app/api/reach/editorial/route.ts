import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
export const dynamic = "force-dynamic";
const category = "creative-editorial-v1";
export async function GET() {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({error:"Autentificare necesară."},{status:401});
  if (access.kind !== "admin") return NextResponse.json({error:"Acces interzis."},{status:403});
  const result = await access.supabase.from("reach_content").select("id,title,body,tags,created_at,category").in("category",[category,"creative-editorial-archived-v1"]).order("created_at",{ascending:false}).limit(100);
  if (result.error) return NextResponse.json({error:"Drafturile editoriale nu sunt disponibile."},{status:503});
  return NextResponse.json({drafts:result.data});
}
export async function POST(request: Request) {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({error:"Autentificare necesară."},{status:401});
  if (access.kind !== "admin") return NextResponse.json({error:"Acces interzis."},{status:403});
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).join(",") !== "generationId") throw Error();
    const id = (body as {generationId:unknown}).generationId;
    if (typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw Error();
    const source = await access.supabase.from("reach_ai_generations").select("output").eq("id",id).single();
    const output = source.data?.output as {content?:unknown;summary?:unknown}|undefined;
    if (source.error || typeof output?.content !== "string" || !output.content.trim() || output.content.length > 6000) throw Error();
    const title = typeof output.summary === "string" && output.summary.trim().length >= 2 ? output.summary.trim().slice(0,200) : "Draft editorial";
    const saved = await access.supabase.from("reach_content").insert({title,body:output.content,content_type:"text",category,tags:[`generation:${id}`]}).select("id,title,body,tags,created_at").single();
    if (saved.error || !saved.data) throw Error();
    return NextResponse.json({draft:saved.data});
  } catch { return NextResponse.json({error:"Aprobarea nu a putut fi salvată. Salvează întâi varianta și încearcă din nou."},{status:400}); }
}

export async function PATCH(request:Request) {
 const access=await getReachAdmin();if(!access)return NextResponse.json({error:"Autentificare necesară."},{status:401});if(access.kind!=="admin")return NextResponse.json({error:"Acces interzis."},{status:403});
 try {const value:unknown=await request.json();if(!value||typeof value!=="object"||Array.isArray(value))throw Error();const v=value as Record<string,unknown>;if(Object.keys(v).some(k=>!["id","action","title"].includes(k))||typeof v.id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v.id)||typeof v.action!=="string"||!["rename","archive","restore","delete","duplicate"].includes(v.action))throw Error();if(v.action==="rename"?(typeof v.title!=="string"||v.title.trim().length<2||v.title.trim().length>200):v.title!==undefined)throw Error();
 const current=await access.supabase.from("reach_content").select("id,title,body,tags,category,content_type").eq("id",v.id).in("category",[category,"creative-editorial-archived-v1"]).eq("content_type","text").single();if(current.error||!current.data)throw Error();const item=current.data;
 if(v.action==="duplicate"){const copy=await access.supabase.from("reach_content").insert({title:(item.title.slice(0,190)+" (copie)"),body:item.body,tags:item.tags,category,content_type:"text"}).select("id").single();if(copy.error||!copy.data)throw Error();return NextResponse.json({ok:true,id:copy.data.id});}
 const update=v.action==="rename"?{title:(v.title as string).trim()}:{category:v.action==="archive"?"creative-editorial-archived-v1":v.action==="restore"?category:"creative-editorial-deleted-v1"};
 const changed=await access.supabase.from("reach_content").update(update).eq("id",v.id).eq("category",item.category).select("id").single();if(changed.error||!changed.data)throw Error();return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Draftul editorial nu a putut fi modificat."},{status:400});}
}
