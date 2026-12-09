"use client";
import { useState } from "react";
import { audiences, objectives } from "@/lib/reach/ai-selection";

type Asset = { id: string; index: number; width: number; height: number; url: string };
type Session = { id: string; status: string; assets: Asset[] };
type Preview = { plan: { variants: { index: number; preset: string; prompt: string }[] }; estimatedCredits: number; simulatedCost: number };
const styles = [["auto","Automat"],["cibero_cinematic","CibeRO Cinematic"],["cibero_premium","CibeRO Premium"],["cibero_authentic","CibeRO Authentic"],["cibero_urban_motion","CibeRO Urban Motion"],["cibero_legacy","CibeRO Legacy"],["custom","Personalizat"]] as const;
export function MediaStudio({ draft }: { draft: string }) {
  const [concept,setConcept]=useState(""); const [operator,setOperator]=useState("");
  const [style,setStyle]=useState("auto"); const [variation,setVariation]=useState("composition");
  const [audience,setAudience]=useState<string>(audiences[0]); const [objective,setObjective]=useState<string>(objectives[0]);
  const [ratio,setRatio]=useState("1:1"); const [count,setCount]=useState(2);
  const [preview,setPreview]=useState<Preview|null>(null); const [sessions,setSessions]=useState<Session[]>([]);
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState(""); const [selected,setSelected]=useState<string|null>(null);
  const [key,setKey]=useState<string|null>(null);
  const creative={style,variation,audience,objective,ratio,count,concept,operator,approvedContext:"",editInstruction:""};
  function changed() { setPreview(null); setKey(null); }
  async function load() {
    const response=await fetch("/api/reach/media/"); const data=await response.json();
    if (!response.ok) throw Error(data.error||"Istoricul nu este disponibil."); setSessions(data.sessions);
  }
  async function send(action:"preview"|"simulate") {
    if (busy) return;
    if (action==="simulate" && (!preview || !key || !window.confirm("Generezi imaginile de test simulate? Nu se consumă credite."))) return;
    setBusy(true); setMessage("");
    try {
      const requestKey=key||crypto.randomUUID(); if (!key) setKey(requestKey);
      const response=await fetch("/api/reach/media/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,requestKey,creative})});
      const data=await response.json(); if (!response.ok) throw Error(data.error||"Operația nu a reușit.");
      if(action==="preview") setPreview(data); else { setMessage(data.resumed?"Cererea existentă a fost redeschisă.":"Simularea a fost procesată."); await load(); setPreview(null); setKey(null); }
    } catch(error) { setMessage(error instanceof Error?error.message:"Operația nu a reușit."); }
    finally { setBusy(false); }
  }
  return <section className="reach-workspace reach-draft-history" aria-labelledby="media-title">
    <div className="reach-workspace-section-heading"><div><h2 id="media-title">Creative Studio</h2><p>Simulare locală: imaginile sunt marcate și nu folosesc credite.</p></div></div>
    <div className="reach-form reach-workspace-form">
      <label className="reach-workspace-wide">Concept<textarea value={concept} maxLength={1000} rows={3} onChange={e=>{setConcept(e.target.value);changed()}} placeholder="Descrie imaginea dorită." /></label>
      {draft && <div className="reach-workspace-wide"><button type="button" className="reach-secondary" onClick={()=>{setConcept(draft.slice(0,1000));changed()}}>Folosește draftul deschis</button></div>}
      <label>Stil<select value={style} onChange={e=>{setStyle(e.target.value);changed()}}>{styles.map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></label>
      <label>Variații<select value={variation} onChange={e=>{setVariation(e.target.value);changed()}}><option value="composition">Același concept, compoziții diferite</option><option value="concept">Concepte distincte</option><option value="style">Stiluri diferite</option></select></label>
      <label>Public<select value={audience} onChange={e=>{setAudience(e.target.value);changed()}}>{audiences.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Obiectiv<select value={objective} onChange={e=>{setObjective(e.target.value);changed()}}>{objectives.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Format<select value={ratio} onChange={e=>{setRatio(e.target.value);changed()}}>{["1:1","4:5","9:16","16:9"].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Număr variante<select value={count} onChange={e=>{setCount(Number(e.target.value));changed()}}>{[2,3,4,5].map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="reach-workspace-wide">Instrucțiuni suplimentare<textarea value={operator} maxLength={1000} rows={2} onChange={e=>{setOperator(e.target.value);changed()}} placeholder="Opțional; obligatoriu pentru stil personalizat." /></label>
      <div className="reach-workspace-wide reach-workspace-actions"><button type="button" onClick={()=>void send("preview")} disabled={busy||!concept.trim()}>Previzualizează planul</button><button type="button" className="reach-secondary" onClick={()=>void load().catch(e=>setMessage(e.message))} disabled={busy}>Redeschide galeria</button></div>
    </div>
    {preview && <div className="reach-draft-editor"><h3>Plan de simulare</h3><p>Estimare orientativă live: {preview.estimatedCredits} credite; simularea costă 0. Generarea live este dezactivată.</p><ol>{preview.plan.variants.map(v=><li key={v.index}><strong>Varianta {v.index} · {v.preset}</strong><details><summary>Prompt</summary><p>{v.prompt}</p></details></li>)}</ol><button type="button" onClick={()=>void send("simulate")} disabled={busy}>Generează simularea</button></div>}
    <p className="reach-workspace-feedback" role="status">{message}</p>
    {sessions.map(session=><article key={session.id} className="reach-draft-card"><h3>Simulare · {session.status}</h3><div className="reach-media-grid">{session.assets.map(asset=><div key={asset.id}><img src={asset.url} alt={`Simulare ${asset.index}`} /><p>{asset.width} × {asset.height}</p><button type="button" className="reach-secondary" onClick={()=>setSelected(asset.id)}>{selected===asset.id?"Selectată":"Selectează"}</button>{selected===asset.id && <a href={asset.url} download={`cibero-simulare-${asset.index}.png`}>Descarcă PNG</a>}</div>)}</div></article>)}
  </section>;
}
