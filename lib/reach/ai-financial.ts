export type FinancialBackend<Input, Response, Saved> = {
  createDraft(input: Input): Promise<string>;
  reserve(draftId: string, estimatedMicros: number, estimatedTokens: number): Promise<string>;
  reconcile(reservationId: string, cost: { known: boolean; micros: number | null; tokens: number | null }): Promise<void>;
  save(draftId: string, input: Input, response: Response): Promise<Saved>;
};

export function financialDependencies<Input, Response, Saved>(backend: FinancialBackend<Input, Response, Saved>) {
  return {
    // A nonzero reservation exercises the real ledger; the simulated provider
    // reconciles to zero actual spend and never sends an external request.
    estimate: async () => ({ micros: 1, tokens: 1 }),
    reserve: async (input: Input, estimate: { micros: number; tokens: number }) => {
      const draftId = await backend.createDraft(input);
      const reservationId = await backend.reserve(draftId, estimate.micros, estimate.tokens);
      return { draftId, reservationId };
    },
    reconcile: async (reservation: { reservationId: string }, response: Response | null) => {
      await backend.reconcile(reservation.reservationId, response === null
        ? { known: false, micros: null, tokens: null }
        : { known: true, micros: 0, tokens: 0 });
    },
    save: async (input: Input, response: Response, reservation: { draftId: string }) => backend.save(reservation.draftId, input, response),
  };
}
