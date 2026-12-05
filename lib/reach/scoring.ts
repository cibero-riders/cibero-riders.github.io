export type ScoreInput = { relevance?: number | null; audiencePotential?: number | null; activity?: number | null };

export function scoreCommunity(input: ScoreInput) {
  const known = [input.relevance, input.audiencePotential, input.activity].filter((value): value is number => typeof value === "number");
  const weighted = (input.relevance ?? 0) * 0.4 + (input.audiencePotential ?? 0) * 0.3 + (input.activity ?? 0) * 0.3;
  const confidence = Math.round((known.length / 3) * 100);
  return { score: Math.round(weighted), confidence, priority: weighted >= 75 ? "high" : weighted >= 50 ? "medium" : "low", unknown: known.length !== 3 };
}
