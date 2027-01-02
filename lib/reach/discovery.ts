import "server-only";
import { scoreCommunity } from "./scoring";
import { normalizeCommunityUrl } from "./urls";

export const discoveryCategories = ["couriers", "subfleets", "fleet_admins", "pfa_srl", "local_jobs", "international"] as const;
export type DiscoveryCategory = (typeof discoveryCategories)[number];
export type DiscoveryRequest = { cities?: string[]; platforms?: string[]; audience?: string; categories?: DiscoveryCategory[]; keywords?: string; national?: boolean; dryRun?: boolean };
export type DiscoveryResult = { title: string; url: string; description: string; source: "brave"; score: number; confidence: number; priority: "high" | "medium" | "low"; status: "discovered"; promotionPermission: null };

const categoryQueries: Record<DiscoveryCategory, string> = {
  couriers: "curieri Bolt Food Glovo Wolt România comunitate",
  subfleets: "subflotă curieri delivery România antreprenori",
  fleet_admins: "administratori flotă curieri delivery România",
  pfa_srl: "PFA SRL curieri delivery România comunitate",
  local_jobs: "locuri de muncă antreprenori comunitate România",
  international: "courieri internaționali România community",
};

function text(value: unknown, length: number) { return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, length) : ""; }
export function makeDiscoveryQuery(input: DiscoveryRequest) {
  const categories: DiscoveryCategory[] = input.categories?.length ? input.categories : ["couriers"];
  const city = input.national || !input.cities?.length ? "România" : input.cities.join(" sau ");
  const platform = input.platforms?.length ? input.platforms.join(" ") : "Facebook Telegram Discord Reddit";
  return [categories.map((category) => categoryQueries[category]).join(" OR "), city, platform, text(input.audience, 100), text(input.keywords, 300)].filter(Boolean).join(" ");
}

export async function discoverWithBrave(input: DiscoveryRequest): Promise<{ query: string; results: DiscoveryResult[]; requestCount: number }> {
  const query = makeDiscoveryQuery(input);
  if (input.dryRun || !process.env.BRAVE_SEARCH_API_KEY) return { query, results: [], requestCount: 0 };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=20`, { headers: { Accept: "application/json", "X-Subscription-Token": process.env.BRAVE_SEARCH_API_KEY }, signal: controller.signal, cache: "no-store" });
    if (!response.ok) throw new Error(`Brave Search a răspuns cu ${response.status}.`);
    const payload = await response.json() as { web?: { results?: Array<{ title?: unknown; url?: unknown; description?: unknown }> } };
    const seen = new Set<string>();
    const results = (payload.web?.results ?? []).flatMap((item) => {
      try {
        const url = normalizeCommunityUrl(text(item.url, 2048));
        if (seen.has(url)) return [];
        seen.add(url);
        const title = text(item.title, 160) || new URL(url).hostname;
        const description = text(item.description, 1000);
        const relevance = /curier|bolt|glovo|wolt|flot|pfa|srl|antrepren/i.test(`${title} ${description}`) ? 75 : 40;
        const score = scoreCommunity({ relevance, audiencePotential: null, activity: null });
        return [{ title, url, description, source: "brave" as const, score: score.score, confidence: score.confidence, priority: score.priority as DiscoveryResult["priority"], status: "discovered" as const, promotionPermission: null }];
      } catch { return []; }
    });
    return { query, results, requestCount: 1 };
  } finally { clearTimeout(timeout); }
}
