"use client";

import { useEffect, useState } from "react";

type Item = { key: string; value: { text: string; used: boolean } };

export function ContentMemory() {
  const [items, setItems] = useState<Item[]>([]);
  const [key, setKey] = useState<string>();
  const [text, setText] = useState("");
  const [used, setUsed] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    const response = await fetch("/api/reach/memory");
    if (!response.ok) throw new Error("Memoria nu este disponibilă.");
    const data = await response.json() as { items: Item[] }; setItems(data.items);
  }
  useEffect(() => { void load().catch(() => setMessage("Memoria nu este disponibilă.")); }, []);
  async function save() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/reach/memory", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...(key ? { key } : {}), text, used }) });
      if (!response.ok) throw new Error("Exemplul nu a putut fi salvat.");
      await load(); setKey(undefined); setText(""); setUsed(true); setMessage("Exemplul a fost salvat.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Eroare."); } finally { setBusy(false); }
  }
  return <section className="reach-draft-history"><div className="reach-workspace-section-heading"><div><h2>Memorie conținut</h2><p className="reach-guidance">Adaugă exemple publicate.</p><p>Nu introduce secrete sau informații private.</p></div></div>
    <div className="reach-form reach-workspace-form reach-memory-form"><label className="reach-workspace-wide" htmlFor="reach-memory-text">Exemplu publicat<textarea id="reach-memory-text" value={text} onChange={(event) => setText(event.target.value)} maxLength={2000} rows={5} placeholder="Adaugă aici un exemplu de conținut publicat." /></label>
    <label className="reach-workspace-wide reach-memory-import"><span aria-hidden="true">Importă TXT</span><input aria-label="Importă TXT" type="file" accept=".txt,text/plain" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 8000) { setMessage("Fișierul este prea mare."); return; } void file.text().then((value) => { if (value.length > 2000) throw new Error("Textul depășește 2.000 de caractere."); setText(value); setMessage(""); }).catch(() => setMessage("Fișierul nu poate fi importat sau este prea lung.")); }} /></label>
    <label className="reach-workspace-wide reach-memory-checkbox"><input type="checkbox" checked={used} onChange={(event) => setUsed(event.target.checked)} /> Folosit — evită repetarea</label>
    <div className="reach-workspace-wide reach-workspace-actions"><button type="button" disabled={busy || !text.trim()} onClick={() => void save()}>{key ? "Salvează exemplul" : "Adaugă exemplul"}</button>{key && <button type="button" className="reach-secondary" onClick={() => { setKey(undefined); setText(""); setUsed(true); }}>Anulează</button>}</div></div>
    <p className="reach-workspace-feedback" role="status" aria-live="polite">{message}</p><div className="reach-draft-list">{items.map((item) => <article className="reach-draft-card" key={item.key}><p className="reach-draft-preview">{item.value.text}</p><span>{item.value.used ? "Folosit" : "Nefolosit"}</span><button type="button" className="reach-secondary" onClick={() => { setKey(item.key); setText(item.value.text); setUsed(item.value.used); }}>Editează</button></article>)}</div>
  </section>;
}
