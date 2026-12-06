import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { ReachAiError, simulateReachAi, validateAiInput } from "@/lib/reach/ai";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 });
  if (access.kind === "forbidden") return NextResponse.json({ error: "Acces rezervat administratorilor Reach." }, { status: 403 });
  try {
    const input = validateAiInput(await request.json());
    const { data: knowledge, error: knowledgeError } = await access.supabase.from("reach_brand_knowledge").select("key,value").eq("is_approved", true);
    if (knowledgeError) throw new ReachAiError("Contextul de brand nu este disponibil.", "provider");
    const result = simulateReachAi(input);
    const { data, error } = await access.supabase.from("reach_ai_generations").insert({ task_type: input.task, status: "draft", input_summary: input.brief, output: { ...result, language: input.language, provider: "simulated", approvedBrandKnowledge: knowledge ?? [] }, model: "simulated", usage: { requests: 0, input_tokens: 0, output_tokens: 0, estimated_usd: 0 } }).select("id,output,status").single();
    if (error) throw new ReachAiError("Draftul AI nu a putut fi salvat.", "provider");
    return NextResponse.json({ generation: data, simulated: true, budget: { maximum_usd: 5, spent_usd: 0, remaining_usd: 5 } });
  } catch (error) { const message = error instanceof ReachAiError ? error.message : "Cererea AI nu a putut fi procesată."; return NextResponse.json({ error: message }, { status: error instanceof ReachAiError && error.code === "invalid_input" ? 400 : 503 }); }
}
