import type { MediaLedger, MediaRequest } from "./media-pricing";

type RpcResult = { data: unknown; error: unknown };
type RpcClient = { rpc(name: string, args: Record<string, unknown>): PromiseLike<RpcResult> };
/** Server-only dependency: pass an authenticated backend client, never a browser client. */
export function createMediaLedger(client: RpcClient, userId: string, provider: "simulated" | "live" = "live"): MediaLedger {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) throw Error("Administrator invalid.");
  async function checked(name: string, args: Record<string, unknown>) {
    const result = await client.rpc(name, args);
    if (result.error) throw Error("Registrul multimedia nu este disponibil sau a respins cererea.");
    return result.data;
  }
  return {
    async reserveAndClaim(key: string, input: MediaRequest, credits: number) {
      // Do not store reference contents in job metadata. Changes still conflict on retry.
      const references = await Promise.all(input.references.map(async (reference) => {
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(reference));
        return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      }));
      const configuration = { provider, prompt: input.prompt, ratio: input.ratio, quality: input.quality, count: input.count, referenceHashes: references, model: "gpt_image_2_6_flare" };
      const rows = await checked("reserve_reach_media_job", { p_request: key, p_user: userId, p_configuration: configuration, p_credits: credits });
      if (!Array.isArray(rows) || rows.length !== 1 || typeof rows[0]?.job_id !== "string" || typeof rows[0]?.should_submit !== "boolean") throw Error("Răspuns invalid din registrul multimedia.");
      return { batchId: rows[0].job_id, shouldSubmit: rows[0].should_submit };
    },
    async recordTask(batchId: string, taskId: string) {
      await checked("mark_reach_media_job", { p_job: batchId, p_status: "submitted", p_task: taskId, p_actual: null });
    },
    async markUnknown(batchId: string) {
      await checked("mark_reach_media_job", { p_job: batchId, p_status: "unknown_cost", p_task: null, p_actual: null });
    },
  };
}
