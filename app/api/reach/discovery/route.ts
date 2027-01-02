import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { discoverWithBrave, discoveryCategories, type DiscoveryRequest } from "@/lib/reach/discovery";

export const dynamic = "force-dynamic";

function bad(message: string, status = 400) { return NextResponse.json({ error: message }, { status }); }
export async function POST(request: Request) {
  const access = await getReachAdmin();
  if (!access) return bad("Autentificare necesară.", 401);
  if (access.kind === "forbidden") return bad("Acces rezervat administratorilor Reach.", 403);
  const { supabase, user } = access;
  let input: DiscoveryRequest;
  try { input = await request.json() as DiscoveryRequest; } catch { return bad("Cerere JSON invalidă."); }
  if (input.categories?.some((category) => !discoveryCategories.includes(category))) return bad("Categoria aleasă nu este validă.");
  // Brave terms currently prohibit retaining result data without explicit storage
  // rights. Keep all real calls disabled until that contractual flag is set.
  const dryRun = true;
  try {
    const discovery = await discoverWithBrave({ ...input, dryRun });
    const { data: search, error } = await supabase.from("reach_discovery_searches").insert({ provider: "brave", query: discovery.query, dry_run: dryRun, status: "completed", api_requests: discovery.requestCount, result_count: discovery.results.length, parameters: input, created_by: user.id }).select("id").single();
    if (error) return bad("Nu s-a putut înregistra căutarea.", 503);
    return NextResponse.json({ ...discovery, dryRun, disabledReason: "Căutările reale sunt dezactivate până la confirmarea drepturilor Brave de stocare a rezultatelor." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Eroare de căutare.";
    await supabase.from("reach_discovery_searches").insert({ provider: "brave", query: "", dry_run: dryRun, status: "failed", error_message: message, parameters: input, created_by: user.id });
    return bad(message, 502);
  }
}
