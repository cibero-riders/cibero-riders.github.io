export const audiences = ["Curieri independenți — PFA", "Curieri independenți — SRL", "Administratori de sub-flote", "Toate categoriile"] as const;
export const objectives = ["Atragere parteneri noi", "Informare", "Prezentare oportunitate", "Comunitate și inspirație"] as const;
export const platforms = ["Facebook", "Instagram", "TikTok", "YouTube"] as const;
export const materials = ["Texte", "Concepte vizuale", "Scenarii video", "Calendar editorial"] as const;
export type AiSelection = { audience: typeof audiences[number]; objective: typeof objectives[number]; platforms: typeof platforms[number][]; materials: typeof materials[number][] };

export function validateSelection(input: unknown): AiSelection {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Selecția nu este validă.");
  const v = input as Record<string, unknown>;
  if (Object.keys(v).sort().join(",") !== "audience,materials,objective,platforms" || !audiences.includes(v.audience as AiSelection["audience"]) || !objectives.includes(v.objective as AiSelection["objective"])) throw new Error("Publicul sau obiectivul nu sunt valide.");
  const list = (value: unknown, allowed: readonly string[]) => Array.isArray(value) && value.length > 0 && value.length <= allowed.length && value.every(item => typeof item === "string" && allowed.includes(item)) && new Set(value).size === value.length;
  if (!list(v.platforms, platforms) || !list(v.materials, materials)) throw new Error("Alege cel puțin o platformă și un material valid.");
  const result = v as AiSelection;
  if (result.platforms.length * result.materials.length > 8) throw new Error("Alege cel mult 8 combinații platformă-material pentru o generare; restrânge selecția.");
  return result;
}
