import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";

export const dynamic = "force-dynamic";

export async function GET() {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 });
  if (access.kind === "forbidden") return NextResponse.json({ error: "Acces interzis." }, { status: 403 });
  const { data, error } = await access.supabase.from("reach_brand_knowledge").select("key,value,updated_at").like("key", "example:%").eq("is_approved", false).order("updated_at", { ascending: false }).limit(50);
  return error ? NextResponse.json({ error: "Memoria nu este disponibilă." }, { status: 503 }) : NextResponse.json({ items: data });
}

export async function PUT(request: Request) {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 });
  if (access.kind === "forbidden") return NextResponse.json({ error: "Acces interzis." }, { status: 403 });
  try {
    const body = await request.json() as { key?: unknown; text?: unknown; used?: unknown };
    if (typeof body.text !== "string" || body.text.trim().length < 1 || body.text.length > 2000 || typeof body.used !== "boolean") return NextResponse.json({ error: "Textul trebuie să aibă 1–2.000 de caractere." }, { status: 400 });
    const key = body.key === undefined ? `example:${crypto.randomUUID()}` : body.key;
    if (typeof key !== "string" || !/^example:[0-9a-f-]{36}$/i.test(key)) return NextResponse.json({ error: "Exemplu invalid." }, { status: 400 });
    const value = { text: body.text.trim(), used: body.used, kind: "public_example_untrusted" };
    const result = body.key === undefined
      ? await access.supabase.from("reach_brand_knowledge").insert({ key, value, is_approved: false, updated_by: access.user.id }).select("key").single()
      : await access.supabase.from("reach_brand_knowledge").update({ value, updated_by: access.user.id }).eq("key", key).eq("is_approved", false).select("key").single();
    if (result.error || !result.data) return NextResponse.json({ error: "Exemplul nu a putut fi salvat." }, { status: 503 });
    return NextResponse.json({ ok: true, key });
  } catch { return NextResponse.json({ error: "Cerere invalidă." }, { status: 400 }); }
}
