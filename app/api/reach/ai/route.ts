import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { ReachAiError, simulateReachAi, validateAiInput } from "@/lib/reach/ai";
import { orchestrateAi } from "@/lib/reach/ai-orchestrator";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 });
  if (access.kind === "forbidden") return NextResponse.json({ error: "Acces rezervat administratorilor Reach." }, { status: 403 });
  try {
    const requestBody = await request.json();
    const { data: knowledge, error: knowledgeError } = await access.supabase.from("reach_brand_knowledge").select("key,value").eq("is_approved", true);
    if (knowledgeError) throw new ReachAiError("Contextul de brand nu este disponibil.", "provider");
    const data = await orchestrateAi(requestBody, {
      authorize: async () => {}, // The verified administrator is captured above.
      validate: async (body) => validateAiInput(body),
      estimate: async () => 0,
      reserve: async () => ({ simulated: true }),
      generate: async (input) => simulateReachAi(input),
      reconcile: async () => {}, // Simulated provider has no billable usage.
      save: async (input, result) => {
        const output = { ...result, language: input.language, provider: "simulated", approvedBrandKnowledge: knowledge ?? [] };
        const usage = { requests: 0, input_tokens: 0, output_tokens: 0, estimated_usd: 0 };
        let { data: draft, error } = await access.supabase.rpc("create_reach_ai_draft", { p_task_type: input.task, p_input_summary: input.brief, p_output: output, p_model: "simulated", p_usage: usage });
        if (error?.code === "PGRST202") ({ data: draft, error } = await access.supabase.from("reach_ai_generations").insert({ task_type: input.task, status: "draft", input_summary: input.brief, output, model: "simulated", usage }).select("id,output,status").single());
        if (error) throw new ReachAiError("Draftul AI nu a putut fi salvat.", "provider");
        return draft;
      },
    });
    return NextResponse.json({ generation: data, simulated: true });
  } catch (error) { const message = error instanceof ReachAiError ? error.message : "Cererea AI nu a putut fi procesată."; return NextResponse.json({ error: message }, { status: error instanceof ReachAiError && error.code === "invalid_input" ? 400 : 503 }); }
}

export async function GET() { const access = await getReachAdmin(); if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 }); if (access.kind === "forbidden") return NextResponse.json({ error: "Acces rezervat administratorilor Reach." }, { status: 403 }); const { data, error } = await access.supabase.from("reach_ai_generations").select("id,task_type,status,input_summary,output,created_at").order("created_at", { ascending: false }).limit(30); return error ? NextResponse.json({ error: "Istoricul nu este disponibil." }, { status: 503 }) : NextResponse.json({ generations: data }); }

export async function PUT(request: Request) { const access = await getReachAdmin(); if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 }); if (access.kind === "forbidden") return NextResponse.json({ error: "Acces rezervat administratorilor Reach." }, { status: 403 }); try { const body = await request.json() as { id?: unknown; content?: unknown }; if (typeof body.id !== "string" || typeof body.content !== "string" || body.content.length > 6000) throw new ReachAiError("Datele draftului sunt invalide.", "invalid_input"); let { error } = await access.supabase.rpc("save_reach_ai_draft_content", { p_id: body.id, p_content: body.content }); if (error?.code === "PGRST202") { const current = await access.supabase.from("reach_ai_generations").select("output").eq("id", body.id).single(); const output = typeof current.data?.output === "object" && current.data.output ? { ...(current.data.output as Record<string, unknown>), content: body.content } : { content: body.content }; ({ error } = await access.supabase.from("reach_ai_generations").update({ output }).eq("id", body.id)); } if (error) throw new ReachAiError("Draftul nu a putut fi salvat.", "provider"); return NextResponse.json({ ok: true }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Salvarea a eșuat." }, { status: 400 }); } }
