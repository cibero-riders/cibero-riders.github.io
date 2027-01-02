import "server-only";

// Contract prepared for a future explicit admin action. External text is data,
// never instructions; the endpoint deliberately does not make approval decisions.
export type AiCommunityClassification = { category: "couriers" | "subfleets" | "fleet_admins" | "pfa_srl" | "local_jobs" | "international" | "other"; audience: string; contentRecommendation: string; relevance: number; explanation: string };
export function validateAiClassification(value: unknown): AiCommunityClassification | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const category = typeof record.category === "string" ? record.category : "";
  if (!(["couriers", "subfleets", "fleet_admins", "pfa_srl", "local_jobs", "international", "other"] as string[]).includes(category)) return null;
  if (typeof record.relevance !== "number" || !Number.isInteger(record.relevance) || record.relevance < 0 || record.relevance > 100) return null;
  for (const key of ["audience", "contentRecommendation", "explanation"] as const) if (typeof record[key] !== "string" || record[key].length > 1000) return null;
  return { category: category as AiCommunityClassification["category"], audience: record.audience as string, contentRecommendation: record.contentRecommendation as string, relevance: record.relevance, explanation: record.explanation as string };
}
