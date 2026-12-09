"use client";

import { useEffect, useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/reach/status-badge";

type Draft = {
  id: string;
  task_type?: string;
  status?: string;
  input_summary?: string;
  created_at?: string;
  output: { content?: string; summary?: string; provider?: string; recommendations?: string[] };
};
type HistoryResponse = { generations?: Draft[]; financialBlock?: string | null; error?: string };

function titleFor(draft: Draft) {
  const title = draft.output.summary?.trim() || draft.input_summary?.trim() || draft.output.content?.trim().split("\n")[0] || "Draft fără titlu";
  return title.length > 100 ? `${title.slice(0, 100)}…` : title;
}

export function AiWorkspace({ mode }: { mode: "simulated" | "live" | "blocked" }) {
  const [task, setTask] = useState<"campaign" | "content">("campaign");
  const [language, setLanguage] = useState<"ro" | "en">("ro");
  const [audience, setAudience] = useState("Curieri independenți PFA");
  const [angle, setAngle] = useState("");
  const [platform, setPlatform] = useState("Facebook");
  const [objective, setObjective] = useState("Informare");
  const [brief, setBrief] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [historyFailed, setHistoryFailed] = useState(false);
  const [financialBlock, setFinancialBlock] = useState<string | null>(null);
  const [history, setHistory] = useState<Draft[]>([]);
  const combinedBrief = [`Obiectiv: ${objective}`, `Platformă: ${platform}`, audience.trim() && `Public: ${audience.trim()}`, angle.trim() && `Unghi editorial: ${angle.trim()}`, brief.trim()].filter(Boolean).join("\n\n");
  const unavailable = mode === "blocked" || Boolean(financialBlock);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch("/api/reach/ai");
        const body = await response.json() as HistoryResponse;
        if (!response.ok) throw new Error(body.error || "Istoricul nu este disponibil.");
        if (active) { setHistory(body.generations || []); setFinancialBlock(body.financialBlock || null); }
      } catch { if (active) { setHistoryFailed(true); setMessage("Istoricul nu a putut fi încărcat. Reîncarcă pagina pentru a încerca din nou."); } }
      finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (draft) document.getElementById("reach-draft-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [draft?.id]);

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || loading || unavailable || combinedBrief.length < 20 || combinedBrief.length > 3000) return;
    if (draft && content !== (draft.output.content || "") && !window.confirm("Ai modificări nesalvate. Generezi alt draft?")) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/reach/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, language, brief: combinedBrief }) });
      const body = await response.json() as { error?: string; generation?: Draft; simulated?: boolean };
      if (!response.ok || !body.generation || typeof body.simulated !== "boolean") throw new Error(body.error || "Generarea nu a reușit.");
      const created = { task_type: task, status: "draft", input_summary: combinedBrief, created_at: new Date().toISOString(), ...body.generation };
      setDraft(created); setHistory((items) => [created, ...items.filter((item) => item.id !== created.id)]); setContent(created.output.content || "");
      setMessage(body.simulated ? "Draftul simulat a fost salvat și poate fi editat." : "Draftul a fost salvat și poate fi editat.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Generarea nu a reușit."); }
    finally { setBusy(false); }
  }

  function openDraft(item: Draft) {
    if (draft && content !== (draft.output.content || "") && !window.confirm("Ai modificări nesalvate. Deschizi alt draft?")) return;
    setDraft(item); setContent(item.output.content || ""); setMessage("");
  }

  async function save() {
    if (!draft || busy) return;
    setBusy(true);
    try {
      const response = await fetch("/api/reach/ai", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: draft.id, content }) });
      if (!response.ok) throw new Error("Nu s-au putut salva modificările.");
      const updated = { ...draft, output: { ...draft.output, content } };
      setDraft(updated); setHistory((items) => items.map((item) => item.id === updated.id ? updated : item)); setMessage("Modificările au fost salvate.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Nu s-au putut salva modificările."); }
    finally { setBusy(false); }
  }

  async function generatePost(direction: string) {
    if (busy || unavailable) return;
    if (draft && content !== (draft.output.content || "") && !window.confirm("Ai modificări nesalvate. Continui?")) return;
    const postBrief = `Platformă: ${platform}\nDirecție aleasă: ${direction}\nContext: ${combinedBrief}`;
    if (postBrief.length > 3000) { setMessage("Scurtează brief-ul înainte de generare."); return; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/reach/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "content", language, brief: postBrief }) });
      const body = await response.json() as { error?: string; generation?: Draft; simulated?: boolean };
      if (!response.ok || !body.generation) throw new Error(body.error || "Generarea nu a reușit.");
      const created = { task_type: "content", status: "draft", input_summary: postBrief, created_at: new Date().toISOString(), ...body.generation };
      setDraft(created); setHistory((items) => [created, ...items]); setContent(created.output.content || "");
      setMessage(body.simulated ? "Postare simulată salvată pentru test; nu este destinată publicării." : "Draftul postării a fost salvat.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Generarea nu a reușit."); } finally { setBusy(false); }
  }

  function chooseVisual(direction: string) {
    const clean = direction.replace(/\s+/g, " ").trim();
    const base = content.replace(/\n?Direcție vizuală aleasă: [^\n]*/g, "").trimEnd();
    const next = clean ? `${base}\n\nDirecție vizuală aleasă: ${clean}` : base;
    if (next.length > 6000) { setMessage("Scurtează draftul înainte de a selecta direcția vizuală."); return; }
    setContent(next); setMessage("Direcția vizuală a fost aleasă. Salvează modificările.");
  }

  return <div className="reach-workspace">
    <div className="reach-workspace-intro"><div><h2>Un draft nou</h2><p className="reach-guidance">Spune-ne ce vrei să comunici. Poți ajusta textul după generare.</p></div><span className={`reach-mode reach-mode--${unavailable ? "blocked" : mode}`}>{mode === "blocked" ? "Mod live · blocat" : unavailable ? `${mode === "live" ? "Mod live" : "Mod simulat"} · indisponibil` : mode === "live" ? "Mod live · poate implica costuri" : "Mod simulat"}</span></div>
    {unavailable && <div className="reach-workspace-block"><p>Generarea nu este disponibilă momentan. Drafturile existente pot fi consultate și editate.</p>{financialBlock && <details><summary>Detalii pentru administrator</summary><p>{financialBlock}</p></details>}</div>}
    <form className="reach-form reach-workspace-form" onSubmit={generate}>
      <label>Tip de conținut<select value={task} onChange={(event) => setTask(event.target.value as "campaign" | "content")}><option value="campaign">Campanie</option><option value="content">Conținut</option></select></label>
      <label>Limba<select value={language} onChange={(event) => setLanguage(event.target.value as "ro" | "en")}><option value="ro">Română</option><option value="en">English</option></select></label>
      <label>Obiectiv<select value={objective} onChange={(event) => setObjective(event.target.value)}><option>Informare</option><option>Prezentare oportunitate</option><option>Comunitate</option></select></label>
      <label>Platformă<select value={platform} onChange={(event) => setPlatform(event.target.value)}><option>Facebook</option><option>Instagram</option><option>TikTok</option><option>YouTube</option></select></label>
      <label>Public<select value={audience} onChange={(event) => setAudience(event.target.value)}><option>Curieri independenți PFA</option><option>Curieri independenți SRL</option><option>Operatori de subflote</option></select></label>
      <label>Unghi editorial <span>opțional</span><input value={angle} onChange={(event) => setAngle(event.target.value)} maxLength={300} placeholder="Perspectiva sau mesajul principal" /></label>
      <label className="reach-workspace-wide">Brief opțional<textarea value={brief} onChange={(event) => setBrief(event.target.value)} maxLength={3000} rows={5} placeholder="Adaugă context și detalii, dacă dorești." /><small>Toate detaliile pot avea împreună cel mult 3.000 de caractere.</small></label>
      {combinedBrief.length > 3000 && <p className="reach-workspace-error reach-workspace-wide">Scurtează textul: ai depășit limita de 3.000 de caractere.</p>}
      <div className="reach-workspace-wide reach-workspace-actions"><button type="submit" disabled={busy || loading || unavailable || combinedBrief.length < 20 || combinedBrief.length > 3000}>{busy ? "Se lucrează…" : task === "campaign" ? "Propune direcții" : "Generează draft"}</button><span>Drafturile necesită verificare umană.</span></div>
    </form>
    <p className="reach-workspace-feedback" role="status" aria-live="polite">{message}</p>
    {draft?.task_type === "campaign" && draft.output.recommendations && <section className="reach-draft-history"><h2>Direcții creative</h2>{draft.output.provider === "simulated" && <p>Simulare — exemple de test, nu conținut publicabil.</p>}{draft.output.recommendations.slice(0, 5).map((direction, index) => <article className="reach-draft-card" key={`${index}-${direction}`}><p>{direction}</p><button type="button" className="reach-secondary" disabled={busy || unavailable} onClick={() => void generatePost(direction)}>Alege și creează postare pentru {platform}</button></article>)}</section>}
    {draft?.task_type === "content" && draft.output.recommendations && draft.output.recommendations.length >= 2 && <section className="reach-draft-history"><h2>Direcție vizuală</h2><label>Alege o variantă<select value={content.match(/(?:^|\n)Direcție vizuală aleasă: ([^\n]*)/)?.[1] || ""} onChange={(event) => chooseVisual(event.target.value)}><option value="">Neselectată</option>{draft.output.recommendations.slice(0, 5).map((direction, index) => { const clean = direction.replace(/\s+/g, " ").trim(); return <option key={`${index}-${clean}`} value={clean}>{clean}</option>; })}</select></label><p className="reach-guidance">Selecția se păstrează în draft după salvare.</p></section>}
    {draft && <section className="reach-draft-editor" id="reach-draft-editor" aria-labelledby="reach-editor-title"><div className="reach-workspace-section-heading"><div><h2 id="reach-editor-title">Editează draftul</h2><p>{titleFor(draft)}</p></div><StatusBadge status={draft.status || "draft"} context="content" /></div><label htmlFor="reach-draft-content">Conținut</label><textarea id="reach-draft-content" value={content} onChange={(event) => setContent(event.target.value)} maxLength={6000} rows={12} /><div className="reach-workspace-actions"><button type="button" onClick={() => void save()} disabled={busy}>Salvează modificările</button><button type="button" className="reach-secondary" onClick={() => void navigator.clipboard.writeText(content).then(() => setMessage("Text copiat.")).catch(() => setMessage("Copierea nu este disponibilă."))}>Copiază</button><button type="button" className="reach-secondary" onClick={() => { const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = "cibero-draft.txt"; link.click(); URL.revokeObjectURL(url); }}>Exportă TXT</button></div></section>}
    <section className="reach-draft-history" aria-labelledby="reach-history-title"><div className="reach-workspace-section-heading"><div><h2 id="reach-history-title">Drafturile tale</h2><p className="reach-guidance">Deschide un draft pentru a continua editarea.</p></div><span>{history.length} {history.length === 1 ? "draft" : "drafturi"}</span></div>
      {loading ? <p>Se încarcă drafturile…</p> : historyFailed && history.length === 0 ? <div className="reach-draft-empty">Istoricul nu este disponibil momentan.</div> : history.length === 0 ? <div className="reach-draft-empty">Nu ai încă drafturi. <span className="reach-guidance">Primul va apărea aici după generare.</span></div> : <div className="reach-draft-list">{history.map((item) => <article className="reach-draft-card" key={item.id}><div className="reach-draft-card-header"><div><p className="reach-draft-meta">{item.task_type === "campaign" ? "Campanie" : item.task_type === "content" ? "Conținut" : "Draft"} · {item.created_at && !Number.isNaN(Date.parse(item.created_at)) ? new Date(item.created_at).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" }) : "Dată indisponibilă"}</p><h3>{titleFor(item)}</h3></div><StatusBadge status={item.status || "draft"} context="content" /></div><p className="reach-draft-preview">{item.output.content?.trim() || "Acest draft nu conține încă text."}</p><button type="button" className="reach-secondary" onClick={() => openDraft(item)} disabled={busy}>Deschide draftul</button></article>)}</div>}
    </section>
  </div>;
}
