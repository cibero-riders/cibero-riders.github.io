export type OrchestrationDependencies<Input, Estimate, Reservation, Response, Saved> = {
  authorize: () => Promise<void>;
  validate: (input: unknown) => Promise<Input>;
  estimate: (input: Input) => Promise<Estimate>;
  reserve: (input: Input, estimate: Estimate) => Promise<Reservation>;
  generate: (input: Input, reservation: Reservation) => Promise<Response>;
  reconcile: (reservation: Reservation, response: Response | null) => Promise<void>;
  save: (input: Input, response: Response, reservation: Reservation) => Promise<Saved>;
};

export async function orchestrateAi<Input, Estimate, Reservation, Response, Saved>(
  input: unknown,
  deps: OrchestrationDependencies<Input, Estimate, Reservation, Response, Saved>,
): Promise<Saved> {
  await deps.authorize();
  const valid = await deps.validate(input);
  const estimate = await deps.estimate(valid);
  const reservation = await deps.reserve(valid, estimate);
  let response: Response;
  try {
    response = await deps.generate(valid, reservation);
  } catch (error) {
    // Unknown provider outcome is never released as if it were free.
    await deps.reconcile(reservation, null);
    throw error;
  }
  await deps.reconcile(reservation, response);
  return deps.save(valid, response, reservation);
}
