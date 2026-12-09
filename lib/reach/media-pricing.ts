/** Runway 1K PNG tariff checked 2026-12-09; see docs/development/MEDIA-001.md. */
export const RUNWAY_MODEL = "gpt_image_2_6_flare" as const;
export const MEDIA_CAP_CREDITS = 200;
export const ratios = { "1:1": "1920:1920", "4:5": "1536:1920", "9:16": "1088:1920", "16:9": "1920:1088" } as const;
export type MediaRatio = keyof typeof ratios;
export type MediaQuality = "low" | "medium" | "high";
export type MediaRequest = { prompt: string; ratio: MediaRatio; quality: MediaQuality; count: number; references: string[] };
const prices: Record<MediaQuality, Record<MediaRatio, number>> = {
  low: { "1:1": 5, "4:5": 4, "9:16": 2, "16:9": 2 },
  medium: { "1:1": 9, "4:5": 6, "9:16": 4, "16:9": 4 },
  high: { "1:1": 11, "4:5": 8, "9:16": 5, "16:9": 5 },
};
export function validateMediaRequest(raw: unknown): MediaRequest {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Cerere imagine invalidă.");
  const r = raw as Record<string, unknown>;
  if (Object.keys(r).some(k => !["prompt", "ratio", "quality", "count", "references"].includes(k))) throw new Error("Parametri necunoscuți.");
  if (typeof r.prompt !== "string" || !r.prompt.trim() || r.prompt.length > 3000 || typeof r.ratio !== "string" || !Object.hasOwn(ratios, r.ratio) || typeof r.quality !== "string" || !Object.hasOwn(prices, r.quality) || !Number.isInteger(r.count) || (r.count as number) < 2 || (r.count as number) > 5 || !Array.isArray(r.references) || r.references.length > 3 || !r.references.every(x => typeof x === "string" && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(x) && x.length <= 1_000_000)) throw new Error("Setări imagine invalide.");
  return { prompt: r.prompt.trim(), ratio: r.ratio as MediaRatio, quality: r.quality as MediaQuality, count: r.count as number, references: r.references as string[] };
}
export function estimateMediaCredits(input: MediaRequest): number {
  const clean = validateMediaRequest(input);
  return (prices[clean.quality][clean.ratio] + clean.references.length) * clean.count;
}
export function runwayRequest(input: MediaRequest) {
  const clean = validateMediaRequest(input);
  return { model: RUNWAY_MODEL, promptText: clean.prompt, ratio: ratios[clean.ratio], quality: clean.quality, reasoningEffort: "low", outputFormat: "png", outputCount: clean.count, ...(clean.references.length ? { referenceImages: clean.references.map(uri => ({ uri })) } : {}) };
}


/** Never wire to an endpoint until a durable, atomic media ledger and storage are verified. */
export function runwayAdapter(config: { enabled?: boolean; key: string; fetch: typeof fetch }) {
  if (config.enabled !== true || !config.key) throw new Error("Furnizorul este dezactivat.");
  async function send(payload: ReturnType<typeof runwayRequest>, jobId: string, index: number): Promise<string> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(jobId) || !Number.isInteger(index) || index < 0 || index > 5) throw Error("Identificator de trasabilitate invalid.");
    const tag = `reach:${jobId.replace(/-/g, "").toLowerCase()}-${index}`;
    // The calling backend must persist a claim before this request. Never retry automatically.
    const response = await config.fetch("https://api.dev.runwayml.com/v1/text_to_image", {
      method: "POST", headers: { Authorization: `Bearer ${config.key}`, "X-Runway-Version": "2024-11-06", "Content-Type": "application/json", "X-Runway-Tags": tag },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(30000), redirect: "error",
    });
    if (!response.ok) throw new Error("Trimiterea nu a putut fi confirmată; costul poate fi necunoscut.");
    const result: unknown = await response.json();
    if (!result || typeof result !== "object" || !("id" in result) || typeof result.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(result.id)) throw new Error("Identificator furnizor invalid; costul poate fi necunoscut.");
    return result.id;
  }
  return {
    async poll(taskId: string): Promise<{ status: "pending" | "running" | "succeeded" | "failed"; outputs: string[] }> {
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(taskId)) throw Error("Identificator invalid.");
      const response = await config.fetch(`https://api.dev.runwayml.com/v1/tasks/${taskId}`, { method: "GET", headers: { Authorization: `Bearer ${config.key}`, "X-Runway-Version": "2024-11-06" }, signal: AbortSignal.timeout(15000), redirect: "error" });
      if (!response.ok) throw Error("Starea nu poate fi verificată.");
      const body: unknown = await response.json();
      if (!body || typeof body !== "object" || Array.isArray(body)) throw Error("Stare invalidă.");
      const value = body as Record<string, unknown>;
      if (value.id !== taskId || typeof value.status !== "string") throw Error("Stare invalidă.");
      if (value.status === "PENDING" || value.status === "THROTTLED") return { status: "pending", outputs: [] };
      if (value.status === "RUNNING") return { status: "running", outputs: [] };
      if (value.status === "FAILED" || value.status === "CANCELLED") return { status: "failed", outputs: [] };
      if (value.status === "SUCCEEDED" && Array.isArray(value.output) && value.output.length >= 1 && value.output.length <= 5 && value.output.every(x => typeof x === "string" && x.length <= 4096)) return { status: "succeeded", outputs: value.output as string[] };
      throw Error("Stare sau rezultat invalid.");
    },
    async submit(input: MediaRequest, jobId: string): Promise<string> {
      estimateMediaCredits(input);
      return send(runwayRequest(input), jobId, 0);
    },
    async submitVariant(input: MediaRequest, variants: { prompt: string }[], index: number, jobId: string): Promise<string> {
      if (!Number.isInteger(index) || index < 1 || index > input.count) throw Error("Variantă invalidă.");
      const plan = runwayVariantRequests(input, variants);
      return send(plan.requests[index - 1], jobId, index);
    },
  };
}


/** Interface for a durable ledger; implementations must serialize reserve/claim. */
export type MediaLedger = {
  reserveAndClaim(key: string, input: MediaRequest, credits: number): Promise<{ batchId: string; shouldSubmit: boolean }>;
  recordTask(batchId: string, taskId: string): Promise<void>;
  markUnknown(batchId: string): Promise<void>;
};
export async function beginMediaBatch(raw: unknown, key: string, ledger: MediaLedger, provider: { submit(input: MediaRequest): Promise<string> }) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key)) throw new Error("Identificator invalid.");
  const input = validateMediaRequest(raw);
  const reservation = await ledger.reserveAndClaim(key, input, estimateMediaCredits(input));
  if (!reservation.shouldSubmit) return { batchId: reservation.batchId, resumed: true };
  try {
    const task = await provider.submit(input);
    await ledger.recordTask(reservation.batchId, task);
  } catch (error) {
    // Even a transport error or a DB failure after submission can be billable.
    await ledger.markUnknown(reservation.batchId);
    throw error;
  }
  return { batchId: reservation.batchId, resumed: false };
}
/** Build a fixed, reviewable per-variant request plan. This does not send anything.
 * Execution requires a durable claim per variant and full-batch reservation.
 */
export function runwayVariantRequests(input: MediaRequest, variants: { prompt: string }[]) {
  const clean = validateMediaRequest(input);
  if (!Array.isArray(variants) || variants.length !== clean.count || !variants.every(v => v && typeof v === "object" && typeof v.prompt === "string" && v.prompt.trim().length > 0 && v.prompt.length <= 32000)) throw Error("Plan de variante invalid.");
  const common = runwayRequest(clean);
  return { estimatedCredits: estimateMediaCredits(clean), requests: variants.map(v => ({ ...common, promptText: v.prompt.trim(), outputCount: 1 })) };
}
