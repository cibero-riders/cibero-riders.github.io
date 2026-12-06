import "server-only";

export type AiTask = "campaign" | "content";
export type AiLanguage = "ro" | "en";
export type AiResult = { summary: string; audience: string[]; recommendations: string[]; warnings: string[]; content: string };

export class ReachAiError extends Error { constructor(message: string, readonly code: "invalid_input" | "disabled" | "timeout" | "refusal" | "provider" | "invalid_output") { super(message); } }

export function validateAiInput(input: unknown): { task: AiTask; language: AiLanguage; brief: string } {
  if (!input || typeof input !== "object") throw new ReachAiError("Cerere AI invalidă.", "invalid_input");
  const value = input as Record<string, unknown>;
  if (value.task !== "campaign" && value.task !== "content") throw new ReachAiError("Tipul de generare nu este valid.", "invalid_input");
  if (value.language !== "ro" && value.language !== "en") throw new ReachAiError("Limba aleasă nu este validă.", "invalid_input");
  if (typeof value.brief !== "string") throw new ReachAiError("Brief-ul este obligatoriu.", "invalid_input");
  const brief = value.brief.trim(); if (brief.length < 20 || brief.length > 3000) throw new ReachAiError("Brief-ul trebuie să aibă între 20 și 3000 de caractere.", "invalid_input");
  return { task: value.task, language: value.language, brief };
}

export function parseResponsesApiOutput(payload: unknown): AiResult {
  const body = payload as { output?: Array<{ type?: string; content?: Array<{ type?: string; text?: unknown; refusal?: unknown }> }> };
  const content = body?.output?.flatMap((item) => item.type === "message" ? item.content ?? [] : []) ?? [];
  if (content.some((item) => item.type === "refusal" || typeof item.refusal === "string")) throw new ReachAiError("Modelul a refuzat cererea. Reformulează brief-ul.", "refusal");
  const text = content.find((item) => item.type === "output_text" && typeof item.text === "string")?.text;
  if (typeof text !== "string") throw new ReachAiError("Răspunsul AI nu conține output text valid.", "invalid_output");
  let parsed: unknown; try { parsed = JSON.parse(text); } catch { throw new ReachAiError("Răspunsul AI nu este JSON valid.", "invalid_output"); }
  const result = parsed as Partial<AiResult>;
  if (typeof result.summary !== "string" || typeof result.content !== "string" || !Array.isArray(result.audience) || !Array.isArray(result.recommendations) || !Array.isArray(result.warnings) || [...result.audience, ...result.recommendations, ...result.warnings].some((item) => typeof item !== "string")) throw new ReachAiError("Răspunsul AI nu respectă schema aprobată.", "invalid_output");
  return { summary: result.summary.slice(0, 1200), content: result.content.slice(0, 6000), audience: result.audience.slice(0, 12), recommendations: result.recommendations.slice(0, 12), warnings: result.warnings.slice(0, 12) };
}

export function simulateReachAi({ task, language, brief }: { task: AiTask; language: AiLanguage; brief: string }): AiResult {
  const ro = language === "ro"; const noun = task === "campaign" ? (ro ? "campanie" : "campaign") : (ro ? "material de conținut" : "content draft");
  return { summary: ro ? `Draft de ${noun} bazat pe brief-ul aprobat.` : `${noun} draft based on the approved brief.`, audience: ro ? ["curieri independenți", "antreprenori interesați de subflote"] : ["independent couriers", "prospective subfleet entrepreneurs"], recommendations: ro ? ["Păstrează mesajul informativ și verificabil.", "Solicită aprobarea umană înainte de distribuire."] : ["Keep the message informative and verifiable.", "Require human approval before distribution."], warnings: ro ? ["Nu include venituri garantate sau promisiuni neaprobate."] : ["Do not include guaranteed earnings or unapproved claims."], content: ro ? `Titlu: ${noun}\n\n${brief}\n\nCibeRO oferă infrastructură pentru dezvoltarea activității. Acest text este un draft și necesită aprobare umană.` : `Title: ${noun}\n\n${brief}\n\nCibeRO provides infrastructure for growing the activity. This text is a draft and requires human approval.` };
}

export async function runReachAiLive(): Promise<never> { throw new ReachAiError("AI live este blocat până la aprobarea controlului atomic de buget.", "disabled"); }
