/** The provider has already responded; a storage failure is recoverable even
 * when no image was saved. Never resubmit the provider task from this step. */
export async function saveMediaOutputs<T>(variants: readonly T[], save: (variant: T) => Promise<void>) {
  let saved = 0;
  try {
    for (const variant of variants) {
      await save(variant);
      saved++;
    }
  } catch {
    return { status: "partial" as const, saved };
  }
  return { status: "completed" as const, saved };
}
