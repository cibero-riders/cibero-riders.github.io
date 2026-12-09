/** Multi-variant submission logic. This module has no environment access or network client.
 * The caller must enforce admin authorization, isolation, credentials and explicit confirmation.
 */
export type PlannedVariant = { preset: string; version: string; prompt: string };
export type VariantDependencies<Input> = {
  reserve: (input: Input) => Promise<{ jobId: string; shouldSubmit: boolean }>;
  prepare: (jobId: string, variants: PlannedVariant[]) => Promise<void>;
  claim: (jobId: string, index: number) => Promise<boolean>;
  submit: (input: Input, variants: PlannedVariant[], index: number, jobId: string) => Promise<string>;
  submitted: (jobId: string, index: number, taskId: string) => Promise<void>;
  unknown: (jobId: string, index: number) => Promise<void>;
};
export async function submitVariantBatch<Input>(input: Input, variants: PlannedVariant[], deps: VariantDependencies<Input>) {
  if (!Array.isArray(variants) || variants.length < 2 || variants.length > 5 || !variants.every(v => v && typeof v.preset === "string" && v.preset.length > 0 && v.preset.length <= 100 && typeof v.version === "string" && v.version.length > 0 && v.version.length <= 30 && typeof v.prompt === "string" && v.prompt.trim().length > 0 && v.prompt.length <= 32000)) throw Error("Plan invalid.");
  const reservation = await deps.reserve(input);
  if (!reservation.shouldSubmit) return { jobId: reservation.jobId, resumed: true };
  await deps.prepare(reservation.jobId, variants);
  for (let index = 1; index <= variants.length; index++) {
    if (!await deps.claim(reservation.jobId, index)) throw Error("Varianta a fost deja revendicată.");
    try {
      const taskId = await deps.submit(input, variants, index, reservation.jobId);
      await deps.submitted(reservation.jobId, index, taskId);
    } catch (error) {
      // If this write fails, the persisted 'sending' state still blocks other claims.
      try { await deps.unknown(reservation.jobId, index); } catch { /* fail closed */ }
      throw error;
    }
  }
  return { jobId: reservation.jobId, resumed: false };
}
