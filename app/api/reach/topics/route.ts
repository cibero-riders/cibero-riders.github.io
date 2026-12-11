import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { validateTopic } from "@/lib/reach/topics";
export const dynamic = "force-dynamic";
const categories = ["topic-saved-v1", "topic-rejected-v1"];
export async function GET() {
  const access = await getReachAdmin();
  if (!access || access.kind !== "admin") return NextResponse.json({error:"Acces interzis."}, {status: access ? 403 : 401});
  const result = await access.supabase.from("reach_content").select("id,title,body,category,tags,created_at").in("category", categories).order("created_at", {ascending:false}).limit(100);
  return result.error ? NextResponse.json({error:"Ideile nu sunt disponibile."},{status:503}) : NextResponse.json({items:result.data});
}
export async function POST(request: Request) {
  const access = await getReachAdmin();
  if (!access || access.kind !== "admin") return NextResponse.json({error:"Acces interzis."}, {status: access ? 403 : 401});
  try {
    const body = validateTopic(await request.json());
    const result = await access.supabase.from("reach_content").insert({title:body.title.trim(),body:body.brief.trim(),content_type:"text",category:body.state === "saved" ? categories[0] : categories[1],tags:[`topic-category:${body.topicCategory}`,`topic-format:${body.format}`],created_by:access.user.id,updated_by:access.user.id}).select("id,title,body,category,tags,created_at").single();
    if (result.error || !result.data) return NextResponse.json({error:"Ideea nu a putut fi salvată."},{status:503});
    return NextResponse.json({item:result.data});
  } catch { return NextResponse.json({error:"Idee invalidă."},{status:400}); }
}
