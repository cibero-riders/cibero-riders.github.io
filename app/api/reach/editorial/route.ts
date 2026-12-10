import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
export const dynamic = "force-dynamic";
const category = "creative-editorial-v1";
export async function GET() {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({error:"Autentificare necesară."},{status:401});
  if (access.kind !== "admin") return NextResponse.json({error:"Acces interzis."},{status:403});
  const result = await access.supabase.from("reach_content").select("id,title,body,tags,created_at").eq("category",category).order("created_at",{ascending:false}).limit(100);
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
