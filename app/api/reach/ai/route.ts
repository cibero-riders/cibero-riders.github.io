import { NextResponse } from "next/server";
import { isCanonicalReachDeployment } from "@/lib/reach/deployment-policy";
import { getReachAdmin } from "@/lib/reach/access";
import { ReachAiError, simulateReachAi, validateAiInput, type AiResult } from "@/lib/reach/ai";
import { orchestrateAi } from "@/lib/reach/ai-orchestrator";
import { financialDependencies } from "@/lib/reach/ai-financial";
import { liveFinancialDependencies, ReachCreativeError } from "@/lib/reach/ai-live-financial";
import { createAdminClient } from "@/lib/supabase/admin";
import { reconciledCreativeResponse, financialBlockMessage, reservationErrorMessage } from "@/lib/reach/financial-status";

export const dynamic = "force-dynamic";
function simulateWithVisuals(input: ReturnType<typeof validateAiInput>) {
  const result = simulateReachAi(input);
  if(input.platformSettings && input.selection){result.content=input.selection.platforms.map(platform=>`${platform}\n\nTexte:\nSIMULARE — exemplu pentru ${platform}, de verificat și rescris.`).join("\n\n---\n\n");return result;}
  if (input.topicDiscovery) { result.summary = "SIMULARE — teme editoriale"; result.recommendations = ["Titlu: O zi, mai multe direcții. Unghi: cum transformi rutina într-un pas de învățare. Brief: discută experiența zilnică a curierilor fără promisiuni.", "Titlu: Întrebările de la început. Unghi: claritatea înaintea unei decizii. Brief: oferă repere generale de organizare pentru publicul ales.", "Titlu: Ritmul propriu. Unghi: echilibru între timp și responsabilitate. Brief: explorează opțiuni fără a inventa beneficii sau venituri."]; return result; }
  if (input.task === "content" && (!input.selection || input.selection.materials.includes("Concepte vizuale"))) result.recommendations = input.language === "ro"
    ? ["Curier în oraș, lumină naturală, accente mov-auriu.", "Hartă de livrare minimalistă, accent pe traseu.", "Birou de organizare a unei flote, detalii discrete aurii."]
    : ["Courier in a city, natural light and purple-gold accents.", "Minimal delivery map focused on the route.", "Fleet management desk with subtle gold details."];
  if (input.visualPresetCount && input.selection?.materials.includes("Concepte vizuale")) {
    const extras = input.language === "ro" ? ["Metaforă vizuală a autonomiei, compoziție editorială.","Portret documentar, accent pe colaborare și încredere."] : ["Visual metaphor for autonomy, editorial composition.","Documentary portrait focused on collaboration and trust."];
    result.recommendations = [...result.recommendations,...extras].slice(0,input.visualPresetCount);
  }
  return result;
}
export async function POST(request: Request) {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 });
  if (access.kind === "forbidden") return NextResponse.json({ error: "Acces rezervat administratorilor Reach." }, { status: 403 });
  try {
    const requestBody = await request.json();
    const validateWithSource = async (body: unknown) => {
      const input = validateAiInput(body);
      if (input.approvedEditorialId) {
        if (!input.selection || input.selection.materials.length !== 1 || input.selection.materials[0] !== "Concepte vizuale" || input.selection.platforms.length !== 1) throw new ReachAiError("Selecția vizuală este invalidă.", "invalid_input");
        const editorial = await access.supabase.from("reach_content").select("body").eq("id",input.approvedEditorialId).eq("category","creative-editorial-v1").eq("content_type","text").single();
        if (editorial.error || typeof editorial.data?.body !== "string" || !editorial.data.body.trim() || editorial.data.body.length > 6000) throw new ReachAiError("Textul aprobat nu este disponibil.", "invalid_input");
        return {...input, refinementSource:editorial.data.body};
      }
      if (!input.sourceGenerationId) return input;
      const source = await access.supabase.from("reach_ai_generations").select("output").eq("id",input.sourceGenerationId).single();
      const output = source.data?.output as {content?:unknown;sessionId?:unknown}|undefined;
      if (source.error || !input.sessionId || output?.sessionId !== input.sessionId || typeof output?.content !== "string" || !output.content.trim() || output.content.length > 20000) throw new ReachAiError("Sursa rafinării nu este disponibilă în această sesiune.", "invalid_input");
      return { ...input, refinementSource: output.content };
    };
    const { data: knowledge, error: knowledgeError } = await access.supabase.from("reach_brand_knowledge").select("key,value").eq("is_approved", true);
    if (knowledgeError) throw new ReachAiError("Contextul de brand nu este disponibil.", "provider");
    const examples = await access.supabase.from("reach_brand_knowledge").select("value").like("key", "example:%").eq("is_approved", false).order("updated_at", { ascending: false }).limit(10);
    if (examples.error) throw new ReachAiError("Memoria de conținut nu este disponibilă.", "provider");
    const priorContent = (examples.data ?? []).map((item) => item.value as { text?: unknown; used?: unknown }).filter((item) => item?.used === true && typeof item.text === "string").map((item) => String(item.text).slice(0, 1000));
    if (process.env.REACH_AI_FINANCIAL_BACKEND === "enabled") {
      const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://invalid.invalid");
      const preview = url.origin === "https://nejxclgpcyouckfkwhrb.supabase.co";
      const isolatedCi = process.env.CI === "true" && process.env.NODE_ENV !== "production" && url.origin === "http://127.0.0.1:54321";
      if ((!preview && !isolatedCi) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) throw new ReachAiError("Proiectul Supabase nu este Preview autorizat.", "disabled");
      const backend = createAdminClient();
      type Input = ReturnType<typeof validateAiInput>;
      const live = process.env.REACH_AI_LIVE_ENABLED === "true";
      const draftBackend = {
        createDraft: async (input) => {
          const { data, error } = await backend.from("reach_ai_generations").insert({ task_type: input.task, status: "draft", input_summary: input.brief, model: live ? process.env.OPENAI_MODEL : "simulated", output: { provider: live ? "openai" : "simulated", language: input.language }, usage: {}, created_by: access.user.id }).select("id").single();
          if (error || !data?.id) throw new ReachAiError("Nu se poate crea draftul securizat.", "provider");
          return data.id as string;
        },
        reserve: async (draftId, micros, tokens) => {
          const { data, error } = await backend.rpc("reserve_reach_ai_budget", { p_generation_id: draftId, p_estimated_micros: micros, p_estimated_tokens: tokens });
          if (error || typeof data !== "string") throw new ReachAiError(reservationErrorMessage(error?.code), "provider");
          return data;
        },
        reconcile: async (id, cost) => {
          const { error } = await backend.rpc("reconcile_reach_ai_budget", { p_reservation_id: id, p_actual_micros: cost.micros, p_actual_tokens: cost.tokens, p_cost_known: cost.known });
          if (error) throw new ReachAiError("Reconcilierea bugetului a eșuat.", "provider");
        },
      } satisfies Pick<Parameters<typeof financialDependencies<Input, AiResult, unknown>>[0], "createDraft" | "reserve" | "reconcile">;
      if (live) {
        if (!isCanonicalReachDeployment(process.env)) throw new ReachAiError("AI live este disponibil doar în portalul canonic Reach.", "disabled");
        // A missing migration or inaccessible status must block live before any OpenAI request.
        const status = await backend.rpc("reach_ai_financial_status");
        const block = financialBlockMessage(status.error ? undefined : status.data);
        if (block) throw new ReachAiError(block, "disabled");
        if (process.env.OPENAI_REGIONAL_PROCESSING !== "true" && process.env.OPENAI_REGIONAL_PROCESSING !== "false") throw new ReachAiError("Configurația costului regional lipsește.", "disabled");
        const liveDeps = liveFinancialDependencies({
          ...draftBackend,
          trace: async (id, requestId, responseId) => {
            const { error } = await backend.rpc("record_reach_ai_request_trace", { p_reservation_id: id, p_request_id: requestId, p_response_id: responseId });
            if (error) throw new ReachAiError("Trasabilitatea cererii nu este disponibilă.", "provider");
          },
          save: async (id, input, response) => {
            const { data, error } = await backend.from("reach_ai_generations").update({ output: { ...response.result, language: input.language, provider: "openai", selection: input.selection ?? null, platformSettings: input.platformSettings ?? null, sessionId: input.sessionId ?? null, approvedEditorialId: input.approvedEditorialId ?? null, approvedBrandKnowledge: knowledge ?? [] }, usage: { requests: 1, input_tokens: response.inputTokens, output_tokens: response.outputTokens, cost_micros: response.costMicros } }).eq("id", id).select("id,output,status").single();
            if (error || !data) throw new ReachAiError("Draftul nu a putut fi salvat.", "provider");
            return data;
          },
        }, { key: process.env.OPENAI_API_KEY ?? "", model: process.env.OPENAI_MODEL ?? "", maxOutputTokens: Number(process.env.OPENAI_MAX_OUTPUT_TOKENS), regionalProcessing: process.env.OPENAI_REGIONAL_PROCESSING === "true", fetch });
        try {
          const generation = await orchestrateAi(requestBody, { authorize: async () => {}, validate: async (body) => ({ ...await validateWithSource(body), brandKnowledge: [...(knowledge ?? []), { type: "untrusted_published_examples_not_facts", examples: priorContent }] }), ...liveDeps });
          return NextResponse.json({ generation, simulated: false });
        } catch (error) {
          const latest = await backend.rpc("reach_ai_financial_status");
          const currentStatus = latest.error ? undefined : latest.data;
          const reason = financialBlockMessage(currentStatus);
          if (error instanceof ReachCreativeError) { const result = reconciledCreativeResponse(currentStatus, error.message); if (result) return NextResponse.json(result, { status: 422 }); }
          if (reason) throw new ReachAiError(reason, "provider");
          throw error;
        }
      }
      const financial = financialDependencies<Input, AiResult, unknown>({
        ...draftBackend,
        save: async (id, input, result) => {
          const { data, error } = await backend.from("reach_ai_generations").update({ output: { ...result, language: input.language, provider: "simulated", selection: input.selection ?? null, platformSettings: input.platformSettings ?? null, sessionId: input.sessionId ?? null, approvedEditorialId: input.approvedEditorialId ?? null, approvedBrandKnowledge: knowledge ?? [] }, usage: { requests: 0, input_tokens: 0, output_tokens: 0, estimated_usd: 0 } }).eq("id", id).select("id,output,status").single();
          if (error || !data) throw new ReachAiError("Draftul nu a putut fi salvat.", "provider");
          return data;
        },
      });
      const generation = await orchestrateAi(requestBody, { authorize: async () => {}, validate: async (body) => validateWithSource(body), ...financial, generate: async (input) => simulateWithVisuals(input) });
      return NextResponse.json({ generation, simulated: true });
    }
    if (process.env.REACH_AI_LIVE_ENABLED === "true") throw new ReachAiError("Adaptorul financiar este obligatoriu pentru AI live.", "disabled");
    const data = await orchestrateAi(requestBody, {
      authorize: async () => {}, // The verified administrator is captured above.
      validate: async (body) => validateWithSource(body),
      estimate: async () => 0,
      reserve: async () => ({ simulated: true }),
      generate: async (input) => simulateWithVisuals(input),
      reconcile: async () => {}, // Simulated provider has no billable usage.
      save: async (input, result) => {
        const output = { ...result, language: input.language, provider: "simulated", selection: input.selection ?? null, platformSettings: input.platformSettings ?? null, sessionId: input.sessionId ?? null, approvedEditorialId: input.approvedEditorialId ?? null, approvedBrandKnowledge: knowledge ?? [] };
        const usage = { requests: 0, input_tokens: 0, output_tokens: 0, estimated_usd: 0 };
        let { data: draft, error } = await access.supabase.rpc("create_reach_simulated_draft", { p_task_type: input.task, p_input_summary: input.brief, p_content: output });
        if (error?.code === "PGRST202") ({ data: draft, error } = await access.supabase.from("reach_ai_generations").insert({ task_type: input.task, status: "draft", input_summary: input.brief, output, model: "simulated", usage }).select("id,output,status").single());
        if (error) throw new ReachAiError("Draftul AI nu a putut fi salvat.", "provider");
        return draft;
      },
    });
    return NextResponse.json({ generation: data, simulated: true });
  } catch (error) { const message = error instanceof ReachAiError || error instanceof ReachCreativeError ? error.message : "Cererea AI nu a putut fi procesată."; return NextResponse.json({ error: message }, { status: error instanceof ReachCreativeError ? 422 : error instanceof ReachAiError && error.code === "invalid_input" ? 400 : 503 }); }
}

export async function GET() {
  const access = await getReachAdmin();
  if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 });
  if (access.kind === "forbidden") return NextResponse.json({ error: "Acces rezervat administratorilor Reach." }, { status: 403 });
  const { data, error } = await access.supabase.from("reach_ai_generations").select("id,task_type,status,input_summary,output,created_at").order("created_at", { ascending: false }).limit(30);
  if (error) return NextResponse.json({ error: "Istoricul nu este disponibil." }, { status: 503 });
  let financialBlock: string | null = null;
  if (process.env.REACH_AI_FINANCIAL_BACKEND === "enabled" || process.env.REACH_AI_LIVE_ENABLED === "true") {
    try {
      const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://invalid.invalid");
      const preview = url.origin === "https://nejxclgpcyouckfkwhrb.supabase.co";
      const isolatedCi = process.env.CI === "true" && process.env.NODE_ENV !== "production" && url.origin === "http://127.0.0.1:54321";
      if (process.env.REACH_AI_FINANCIAL_BACKEND !== "enabled" || (!preview && !isolatedCi) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) throw new Error("Unavailable");
      const status = await createAdminClient().rpc("reach_ai_financial_status");
      // Older Preview schemas may still run the simulated mode before 031 is approved.
      financialBlock = status.error?.code === "PGRST202" && process.env.REACH_AI_LIVE_ENABLED !== "true" ? null : financialBlockMessage(status.error ? undefined : status.data);
    } catch { financialBlock = financialBlockMessage(undefined); }
  }
  const stateResult = await access.supabase.from("reach_draft_state").select("generation_id,title,state");
  const managementAvailable = !stateResult.error;
  const states = new Map((stateResult.data ?? []).map(item => [item.generation_id,item]));
  const generations = (data ?? []).map(item => ({...item, management: states.get(item.id) ?? {title:null,state:"active"}}));
  return NextResponse.json({ generations, financialBlock, managementAvailable });
}

export async function PUT(request: Request) { const access = await getReachAdmin(); if (!access) return NextResponse.json({ error: "Autentificare necesară." }, { status: 401 }); if (access.kind === "forbidden") return NextResponse.json({ error: "Acces rezervat administratorilor Reach." }, { status: 403 }); try { const body = await request.json() as { id?: unknown; content?: unknown }; if (typeof body.id !== "string" || typeof body.content !== "string" || body.content.length > 6000) throw new ReachAiError("Datele draftului sunt invalide.", "invalid_input"); let { error } = await access.supabase.rpc("save_reach_ai_draft_content", { p_id: body.id, p_content: body.content }); if (error?.code === "PGRST202") { const current = await access.supabase.from("reach_ai_generations").select("output").eq("id", body.id).single(); const output = typeof current.data?.output === "object" && current.data.output ? { ...(current.data.output as Record<string, unknown>), content: body.content } : { content: body.content }; ({ error } = await access.supabase.from("reach_ai_generations").update({ output }).eq("id", body.id)); } if (error) throw new ReachAiError("Draftul nu a putut fi salvat.", "provider"); return NextResponse.json({ ok: true }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Salvarea a eșuat." }, { status: 400 }); } }

export async function PATCH(request: Request) {
  const access = await getReachAdmin(); if (!access) return NextResponse.json({error:"Autentificare necesară."},{status:401}); if(access.kind !== "admin") return NextResponse.json({error:"Acces interzis."},{status:403});
  try { const body: unknown=await request.json(); if (!body || typeof body !== "object" || Array.isArray(body)) throw Error();
    const value=body as Record<string,unknown>; if(Object.keys(value).some(k=>!["id","action","title"].includes(k)) || typeof value.id!=="string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.id) || typeof value.action!=="string" || !["archive","restore","delete","rename","duplicate"].includes(value.action) || (value.action === "rename" ? typeof value.title!=="string" || value.title.trim().length<2 || value.title.trim().length>200 : value.title!==undefined)) throw Error();
    const {error}=value.action === "duplicate" ? await access.supabase.rpc("duplicate_reach_generation",{p_id:value.id}) : await access.supabase.rpc("manage_reach_generation",{p_id:value.id,p_action:value.action,p_title:value.action === "rename" ? value.title : null});
    if(error) return NextResponse.json({error:"Operațiunea nu este disponibilă sau draftul este în curs de procesare."},{status:503});
    return NextResponse.json({ok:true});
  } catch {return NextResponse.json({error:"Cerere invalidă."},{status:400});}
}
