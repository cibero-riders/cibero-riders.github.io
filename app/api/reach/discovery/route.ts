import { NextResponse } from "next/server";
import { requireReachAdmin } from "@/lib/reach/access";
import { discoverWithBrave, discoveryCategories, type DiscoveryRequest } from "@/lib/reach/discovery";

export const dynamic = "force-dynamic";
const MAX_SEARCHES_PER_DAY = 20;
const MAX_SEARCHES_PER_HOUR = 5;

function bad(message: string, status = 400) { return NextResponse.json({ error: message }, { status }); }
export async function POST(request: Request) {
  const { supabase, user } = await requireReachAdmin();
  let input: DiscoveryRequest;
  try { input = await request.json() as DiscoveryRequest; } catch { return bad("Cerere JSON invalidă."); }
  if (input.categories?.some((category) => !discoveryCategories.includes(category))) return bad("Categoria aleasă nu este validă.");
  const dryRun = input.dryRun === true || !process.env.BRAVE_SEARCH_API_KEY;
  const sinceHour = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [hourly, daily] = await Promise.all([
    supabase.from("reach_discovery_searches").select("id", { count: "exact", head: true }).eq("created_by", user.id).gte("created_at", sinceHour),
    supabase.from("reach_discovery_searches").select("id", { count: "exact", head: true }).gte("created_at", today.toISOString()),
  ]);
  if (hourly.error || daily.error) return bad("Istoricul de consum nu este disponibil. Aplică migrarea 027.", 503);
  if (!dryRun && ((hourly.count ?? 0) >= MAX_SEARCHES_PER_HOUR || (daily.count ?? 0) >= MAX_SEARCHES_PER_DAY)) return bad("Limita de căutări este atinsă; modul de căutare este oprit automat.", 429);
  try {
    const discovery = await discoverWithBrave({ ...input, dryRun });
    const { data: search, error } = await supabase.from("reach_discovery_searches").insert({ provider: "brave", query: discovery.query, dry_run: dryRun, status: "completed", api_requests: discovery.requestCount, result_count: discovery.results.length, parameters: input, created_by: user.id }).select("id").single();
    if (error) return bad("Nu s-a putut înregistra căutarea.", 503);
    if (discovery.results.length) await supabase.from("reach_discovery_results").insert(discovery.results.map((result) => ({ search_id: search.id, title: result.title, url: result.url, description: result.description, proposed_score: result.score, confidence: result.confidence, priority: result.priority, source: result.source })));
    return NextResponse.json({ ...discovery, dryRun, disabledReason: !process.env.BRAVE_SEARCH_API_KEY ? "Lipsește BRAVE_SEARCH_API_KEY; nu s-a făcut nicio cerere externă." : undefined });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Eroare de căutare.";
    await supabase.from("reach_discovery_searches").insert({ provider: "brave", query: "", dry_run: dryRun, status: "failed", error_message: message, parameters: input, created_by: user.id });
    return bad(message, 502);
  }
}
