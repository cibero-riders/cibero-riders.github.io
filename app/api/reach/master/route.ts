import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
export const dynamic = "force-dynamic";
const category="creative-master-v1";
export async function GET() {
 const access=await getReachAdmin(); if(!access) return NextResponse.json({error:"Autentificare necesară."},{status:401}); if(access.kind!=="admin") return NextResponse.json({error:"Acces interzis."},{status:403});
 const result=await access.supabase.from("reach_content").select("id,title,body,updated_at").eq("category",category).order("updated_at",{ascending:false}).limit(50);
 if(result.error) return NextResponse.json({error:"Masterele nu sunt disponibile."},{status:503}); return NextResponse.json({masters:result.data});
}
export async function POST(request:Request) {
 const access=await getReachAdmin(); if(!access) return NextResponse.json({error:"Autentificare necesară."},{status:401}); if(access.kind!=="admin") return NextResponse.json({error:"Acces interzis."},{status:403});
 try {
  const value:unknown=await request.json(); if(!value || typeof value!=="object" || Array.isArray(value)) throw Error();
  const body=value as Record<string,unknown>; if(Object.keys(body).some(k=>!["id","title","content"].includes(k)) || typeof body.title!=="string" || body.title.trim().length<2 || body.title.trim().length>200 || typeof body.content!=="string" || !body.content.trim() || body.content.length>20000) throw Error();
  const row={title:body.title.trim(),body:body.content,content_type:"text",category};
  let result;
  if(body.id===undefined) result=await access.supabase.from("reach_content").insert(row).select("id,title,body,updated_at").single();
  else {if(typeof body.id!=="string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)) throw Error(); result=await access.supabase.from("reach_content").update(row).eq("id",body.id).eq("category",category).select("id,title,body,updated_at").single();}
  if(result.error || !result.data) throw Error(); return NextResponse.json({master:result.data});
 } catch {return NextResponse.json({error:"Masterul nu a putut fi salvat. Verifică titlul și limita de 20.000 de caractere."},{status:400});}
}
