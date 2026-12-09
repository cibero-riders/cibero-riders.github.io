import { isCanonicalReachDeployment } from "@/lib/reach/deployment-policy";
import { AiWorkspace } from "@/components/reach/ai-workspace";
import { ContentMemory } from "@/components/reach/content-memory";
import { getAiMode } from "@/lib/reach/ai-mode";
export const dynamic = "force-dynamic";
export default function Page() {
  const requestedMode = getAiMode(process.env.REACH_AI_LIVE_ENABLED, process.env.REACH_AI_FINANCIAL_BACKEND);
  const mode = requestedMode === "live" && !isCanonicalReachDeployment(process.env) ? "blocked" : requestedMode;
  return <><header className="reach-page-header"><div><p className="reach-eyebrow">CONȚINUT · AI WORKSPACE</p><h1>Pregătește conținut</h1><p className="reach-guidance">Pornește de la un brief, apoi editează și verifică fiecare draft înainte de folosire.</p></div></header><AiWorkspace mode={mode} /><ContentMemory /></>;
}
