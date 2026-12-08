import { AiWorkspace } from "@/components/reach/ai-workspace";
import { getAiMode } from "@/lib/reach/ai-mode";
export const dynamic = "force-dynamic";
export default function Page() {
  const mode = getAiMode(process.env.REACH_AI_LIVE_ENABLED, process.env.REACH_AI_FINANCIAL_BACKEND);
  return <><header className="reach-page-header"><div><p className="reach-eyebrow">CIBERO REACH · AI WORKSPACE</p><h1>AI Workspace</h1><p>{mode === "live" ? "Mod live OpenAI: generările pot avea costuri." : mode === "blocked" ? "Mod live blocat: adaptorul financiar este necesar." : "Mod simulat: nu sunt efectuate apeluri plătite."}</p></div></header><AiWorkspace mode={mode} /></>;
}
