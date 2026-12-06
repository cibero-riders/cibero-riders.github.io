"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Draft = { id: string; output: { content?: string; summary?: string } };

export function AiWorkspace() {
  const [task, setTask] = useState<"campaign" | "content">("campaign");
  const [language, setLanguage] = useState<"ro" | "en">("ro");
  const [brief, setBrief] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("AI funcționează în mod simulat; nu sunt efectuate apeluri plătite.");
  const [busy, setBusy] = useState(false);
  async function generate() {
    setBusy(true); setMessage("");
    try { const response = await fetch("/api/reach/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, language, brief }) }); const body = await response.json() as { error?: string; generation?: Draft }; if (!response.ok || !body.generation) throw new Error(body.error || "Generarea nu a reușit."); setDraft(body.generation); setContent(body.generation.output.content || ""); setMessage("Draft simulat salvat. Îl poți edita înainte de reutilizare."); } catch (error) { setMessage(error instanceof Error ? error.message : "Generarea nu a reușit."); } finally { setBusy(false); }
  }
  async function save() { if (!draft) return; setBusy(true); const { error } = await createClient().from("reach_ai_generations").update({ output: { ...draft.output, content } }).eq("id", draft.id); setMessage(error ? "Nu s-au putut salva modificările." : "Draftul editat a fost salvat."); setBusy(false); }
  return <section className="reach-form"><label>Tip<select value={task} onChange={(event) => setTask(event.target.value as "campaign" | "content")}><option value="campaign">Campanie</option><option value="content">Conținut</option></select></label><label>Limbă<select value={language} onChange={(event) => setLanguage(event.target.value as "ro" | "en")}><option value="ro">Română</option><option value="en">English</option></select></label><label style={{ gridColumn: "span 2" }}>Brief<textarea value={brief} onChange={(event) => setBrief(event.target.value)} minLength={20} maxLength={3000} placeholder="Obiectiv, public, mesaj și constrângeri aprobate…" /></label><div><button type="button" disabled={busy || brief.trim().length < 20} onClick={() => void generate()}>{busy ? "Se generează…" : "Generează draft simulat"}</button>{draft && <button className="reach-secondary" type="button" disabled={busy} onClick={() => void save()}>Salvează editarea</button>}</div>{draft && <label style={{ gridColumn: "1 / -1" }}>Draft editabil<textarea value={content} onChange={(event) => setContent(event.target.value)} /></label>}<p className="reach-notice" style={{ gridColumn: "1 / -1" }} role="status">{message}</p></section>;
}
