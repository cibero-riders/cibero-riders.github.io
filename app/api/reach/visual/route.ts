import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
export const dynamic="force-dynamic";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const categories=["creative-visual-v1","creative-visual-approved-v1"];
export async function GET(request:Request){
 const a=await getReachAdmin();if(!a)return NextResponse.json({error:"Autentificare necesară."},{status:401});if(a.kind!=="admin")return NextResponse.json({error:"Acces interzis."},{status:403});
 const id=new URL(request.url).searchParams.get("editorialId");if(!id||!uuid.test(id))return NextResponse.json({error:"Sursă invalidă."},{status:400});
 const source=await a.supabase.from("reach_content").select("id").eq("id",id).eq("category","creative-editorial-v1").single();if(source.error||!source.data)return NextResponse.json({error:"Textul aprobat nu este disponibil."},{status:404});
 const r=await a.supabase.from("reach_content").select("id,title,body,category,tags,created_at").in("category",categories).contains("tags",[`editorial:${id}`]).order("created_at",{ascending:false}).limit(50);if(r.error)return NextResponse.json({error:"Conceptele nu sunt disponibile."},{status:503});return NextResponse.json({concepts:r.data});
}
export async function POST(request:Request){
 const a=await getReachAdmin();if(!a)return NextResponse.json({error:"Autentificare necesară."},{status:401});if(a.kind!=="admin")return NextResponse.json({error:"Acces interzis."},{status:403});
 try{const b:unknown=await request.json();if(!b||typeof b!=="object"||Array.isArray(b))throw Error();const v=b as Record<string,unknown>;if(Object.keys(v).sort().join(",")!=="generationId,index"||typeof v.generationId!=="string"||!uuid.test(v.generationId)||!Number.isInteger(v.index)||(v.index as number)<0||(v.index as number)>4)throw Error();
 const g=await a.supabase.from("reach_ai_generations").select("output").eq("id",v.generationId).single();const out=g.data?.output as {approvedEditorialId?:unknown;recommendations?:unknown}|undefined;if(g.error||typeof out?.approvedEditorialId!=="string"||!uuid.test(out.approvedEditorialId)||!Array.isArray(out.recommendations))throw Error();const text=out.recommendations[v.index as number];if(typeof text!=="string"||!text.trim()||text.length>500)throw Error();
 const source=await a.supabase.from("reach_content").select("id").eq("id",out.approvedEditorialId).eq("category","creative-editorial-v1").single();if(source.error||!source.data)throw Error();
 const saved=await a.supabase.from("reach_content").insert({title:"Concept vizual",body:text,category:categories[0],content_type:"text",tags:[`editorial:${out.approvedEditorialId}`,`generation:${v.generationId}`]}).select("id,title,body,category,tags,created_at").single();if(saved.error||!saved.data)throw Error();return NextResponse.json({concept:saved.data});
 }catch{return NextResponse.json({error:"Conceptul nu a putut fi salvat."},{status:400});}
}
export async function PATCH(request:Request){
 const a=await getReachAdmin();if(!a)return NextResponse.json({error:"Autentificare necesară."},{status:401});if(a.kind!=="admin")return NextResponse.json({error:"Acces interzis."},{status:403});
 try{const b:unknown=await request.json();if(!b||typeof b!=="object"||Array.isArray(b))throw Error();const v=b as Record<string,unknown>;if(Object.keys(v).sort().join(",")!=="action,content,id"||typeof v.id!=="string"||!uuid.test(v.id)||typeof v.action!=="string"||!["save","approve"].includes(v.action)||typeof v.content!=="string"||!v.content.trim()||v.content.length>2000)throw Error();
 const current=await a.supabase.from("reach_content").select("id").eq("id",v.id).eq("category",categories[0]).single();if(current.error||!current.data)throw Error();
 const r=await a.supabase.from("reach_content").update({body:v.content,category:v.action==="approve"?categories[1]:categories[0]}).eq("id",v.id).eq("category",categories[0]).select("id").single();if(r.error||!r.data)throw Error();return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Conceptul nu a putut fi aprobat."},{status:400});}
}
