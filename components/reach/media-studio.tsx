"use client";
import { useEffect, useState } from "react";
import { audiences, objectives } from "@/lib/reach/ai-selection";
import { StatusBadge } from "@/components/reach/status-badge";

type Asset = { id: string; index: number; width: number; height: number; url: string };
type Session = { id: string; status: string; selectedAssetId: string | null; configuration: { creative: { style: string; variation: string; audience: string; objective: string; ratio: string; count: number; concept: string; operator: string; editInstruction: string }; quality: string; referenceIds: string[]; draftId: string | null; campaignId: string | null }; assets: Asset[] };
type Reference = { id: string; width: number; height: number; url: string };
type Budget = { budget_credits:number; confirmed_credits:number; held_credits:number; available_credits:number; uncertain:boolean; enabled:boolean };
type Preview = { planHash:string; ratioNotice:string|null; plan: { variants: { index: number; preset: string; prompt: string }[] }; estimatedCredits: number; simulatedCost: number };
const styles = [["auto","Automat"],["cibero_cinematic","CibeRO Cinematic"],["cibero_premium","CibeRO Premium"],["cibero_authentic","CibeRO Authentic"],["cibero_urban_motion","CibeRO Urban Motion"],["cibero_legacy","CibeRO Legacy"],["custom","Personalizat"]] as const;
export function MediaStudio({ draft, draftId }: { draft: string; draftId: string | null }) {
  const [linkedDraft,setLinkedDraft]=useState<string|null>(null); const [concept,setConcept]=useState(""); const [operator,setOperator]=useState(""); const [editInstruction,setEditInstruction]=useState("");
  const [style,setStyle]=useState("auto"); const [variation,setVariation]=useState("composition");
  const [audience,setAudience]=useState<string>(audiences[0]); const [objective,setObjective]=useState<string>(objectives[0]);
  const [ratio,setRatio]=useState("1:1"); const [count,setCount]=useState(2); const [quality,setQuality]=useState("low");
  const [preview,setPreview]=useState<Preview|null>(null); const [sessions,setSessions]=useState<Session[]>([]);
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState(""); const [selected,setSelected]=useState<Record<string,string>>({});
  const [key,setKey]=useState<string|null>(null);
  const [budget,setBudget]=useState<Budget|null>(null); const [campaigns,setCampaigns]=useState<{id:string;title:string}[]>([]); const [campaignId,setCampaignId]=useState("");
  const [rightsConfirmed,setRightsConfirmed]=useState(false);
  const [references,setReferences]=useState<Reference[]>([]); const [referenceIds,setReferenceIds]=useState<string[]>([]);
  const creative={style,variation,audience,objective,ratio,count,concept,operator,approvedContext:"",editInstruction};
  function changed() { setPreview(null); setKey(null); }
  async function load() {
    const response=await fetch("/api/reach/media/"); const data=await response.json();
    if (!response.ok) throw Error(data.error||"Istoricul nu este disponibil."); setSessions(data.sessions); setSelected(Object.fromEntries(data.sessions.filter((item:Session)=>item.selectedAssetId).map((item:Session)=>[item.id,item.selectedAssetId]))); setReferences(data.references || []); setCampaigns(data.campaigns || []); setBudget(data.budget || null);
  }
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function loadInitial() {
      try {
        const response = await fetch("/api/reach/media/", { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw Error(data.error || "Istoricul nu este disponibil.");
        if (!active) return;
        setSessions(data.sessions);
        setSelected(Object.fromEntries(data.sessions.filter((item: Session) => item.selectedAssetId).map((item: Session) => [item.id, item.selectedAssetId])));
        setReferences(data.references || []);
        setCampaigns(data.campaigns || []);
        setBudget(data.budget || null);
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : "Istoricul nu este disponibil.");
      }
    }
    void loadInitial();
    return () => { active = false; controller.abort(); };
  }, []);
  async function upload(file: File | undefined) {
    if (!file) return; if (!rightsConfirmed) { setMessage("Confirmă că ai dreptul să folosești imaginea."); return; } if (file.size > 700000 || !["image/png","image/jpeg","image/webp"].includes(file.type)) { setMessage("Alege o imagine PNG, JPG sau WebP de cel mult 700 KB."); return; }
    setBusy(true); setMessage("");
    try {
      const response=await fetch("/api/reach/media/reference/",{method:"POST",headers:{"Content-Type":file.type,"X-Reach-Rights":"confirmed"},body:file});
      const data=await response.json(); if (!response.ok) throw Error(data.error||"Importul a eșuat.");
      setReferences(items=>[data,...items]); setMessage("Referința este salvată privat. Selecteaz-o înainte de previzualizare.");
    } catch(error) { setMessage(error instanceof Error ? error.message : "Importul a eșuat."); } finally { setBusy(false); }
  }
  async function useAsset(assetId: string) {
    setBusy(true); setMessage("");
    try {
      const response=await fetch("/api/reach/media/reference/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({assetId})});
      const data=await response.json(); if (!response.ok) throw Error(data.error||"Referința nu este disponibilă.");
      setReferences(items=>[data,...items]); setReferenceIds([data.id]); changed(); setMessage("Imaginea este selectată ca referință. Adaugă instrucțiunile de editare și previzualizează planul.");
    } catch(error) { setMessage(error instanceof Error ? error.message : "Referința nu este disponibilă."); } finally { setBusy(false); }
  }
  async function selectAsset(sessionId:string,assetId:string) {
    if(busy) return; setBusy(true); setMessage("");
    try {
      const response=await fetch("/api/reach/media/select/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId,assetId})});
      const data=await response.json(); if(!response.ok) throw Error(data.error||"Selecția nu a putut fi salvată.");
      setSelected(items=>({...items,[sessionId]:assetId})); setMessage("Selecția a fost salvată.");
    } catch(error) { setMessage(error instanceof Error?error.message:"Selecția nu a putut fi salvată."); } finally { setBusy(false); }
  }
  async function recover(sessionId:string) {
    if(busy) return; setBusy(true); setMessage("");
    try {
      const response=await fetch("/api/reach/media/recover/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId})});
      const data=await response.json(); if(!response.ok) throw Error(data.error||"Recuperarea a eșuat.");
      await load(); setMessage("Imaginile simulate au fost recuperate fără apel extern.");
    } catch(error) { setMessage(error instanceof Error?error.message:"Recuperarea a eșuat."); } finally { setBusy(false); }
  }
  function reopen(session: Session) {
    const config = session.configuration;
    const creative = config?.creative;
    if (!creative || typeof creative.concept !== "string" || !Array.isArray(config.referenceIds)) { setMessage("Configurația acestei sesiuni nu poate fi redeschisă."); return; }
    setStyle(creative.style); setVariation(creative.variation); setAudience(creative.audience); setObjective(creative.objective);
    setRatio(creative.ratio); setCount(creative.count); setConcept(creative.concept); setOperator(creative.operator); setEditInstruction(creative.editInstruction);
    setQuality(config.quality); setLinkedDraft(config.draftId); setCampaignId(config.campaignId || "");
    const available = config.referenceIds.filter(id => references.some(ref => ref.id === id));
    setReferenceIds(available); changed();
    setMessage(available.length === config.referenceIds.length ? "Configurația a fost redeschisă. Verifică planul înainte de o nouă simulare." : "Configurația a fost redeschisă; unele referințe nu sunt disponibile și trebuie selectate din nou.");
  }
  async function send(action:"preview"|"simulate") {
    if (busy) return;
    if (action==="simulate" && (!preview || !key || !window.confirm("Generezi imaginile de test simulate? Nu se consumă credite."))) return;
    setBusy(true); setMessage("");
    try {
      const requestKey=key||crypto.randomUUID(); if (!key) setKey(requestKey);
      const response=await fetch("/api/reach/media/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,requestKey,creative,referenceIds,draftId:linkedDraft,campaignId:campaignId || null,quality,approvalHash:action==="simulate" ? preview?.planHash : null})});
      const data=await response.json(); if (!response.ok) throw Error(data.error||"Operația nu a reușit.");
      if(action==="preview") setPreview(data); else { setMessage(data.resumed?"Cererea existentă a fost redeschisă.":"Simularea a fost procesată."); await load(); setPreview(null); setKey(null); }
    } catch(error) { setMessage(error instanceof Error?error.message:"Operația nu a reușit."); }
    finally { setBusy(false); }
  }
  return <section className="reach-workspace reach-draft-history" aria-labelledby="media-title">
    <div className="reach-workspace-section-heading"><div><h2 id="media-title">Creative Studio</h2><p>Simulare locală: imaginile sunt marcate și nu folosesc credite. Calitatea aleasă influențează doar estimarea live.</p></div></div>
    <div className="reach-form reach-workspace-form">
      <label className="reach-workspace-wide">Concept<textarea value={concept} maxLength={1000} rows={3} onChange={e=>{setConcept(e.target.value);changed()}} placeholder="Descrie imaginea dorită." /></label>
      {linkedDraft && <p className="reach-workspace-wide">Asociat draftului selectat. <button type="button" className="reach-secondary" onClick={()=>{setLinkedDraft(null);changed()}}>Elimină asocierea</button></p>}
      {draft && <div className="reach-workspace-wide"><button type="button" className="reach-secondary" onClick={()=>{setConcept(draft.slice(0,1000));setLinkedDraft(draftId);changed()}}>Folosește draftul deschis</button></div>}
      <label>Campanie opțională<select value={campaignId} onChange={e=>{setCampaignId(e.target.value);changed()}}><option value="">Fără campanie</option>{campaigns.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select><small>Reîncarcă galeria pentru lista de campanii.</small></label>
      <label>Stil<select value={style} onChange={e=>{setStyle(e.target.value);changed()}}>{styles.map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></label>
      <label>Variații<select value={variation} onChange={e=>{setVariation(e.target.value);changed()}}><option value="composition">Același concept, compoziții diferite</option><option value="concept">Concepte distincte</option><option value="style">Stiluri diferite</option></select></label>
      <label>Public<select value={audience} onChange={e=>{setAudience(e.target.value);changed()}}>{audiences.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Obiectiv<select value={objective} onChange={e=>{setObjective(e.target.value);changed()}}>{objectives.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Format<select value={ratio} onChange={e=>{setRatio(e.target.value);changed()}}>{["1:1","4:5","9:16","16:9"].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Calitate<select value={quality} onChange={e=>{setQuality(e.target.value);changed()}}><option value="low">Economică</option><option value="medium">Medie</option><option value="high">Ridicată</option></select></label>
      <label>Număr variante<select value={count} onChange={e=>{setCount(Number(e.target.value));changed()}}>{[2,3,4,5].map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="reach-workspace-wide">Instrucțiuni suplimentare<textarea value={operator} maxLength={1000} rows={2} onChange={e=>{setOperator(e.target.value);changed()}} placeholder="Opțional; obligatoriu pentru stil personalizat." /></label>
      <label className="reach-workspace-wide">Instrucțiuni de editare<textarea value={editInstruction} maxLength={500} rows={2} onChange={e=>{setEditInstruction(e.target.value);changed()}} placeholder="Ce dorești să modifici?" /></label>
      <label className="reach-workspace-wide reach-media-rights"><input type="checkbox" checked={rightsConfirmed} onChange={e=>setRightsConfirmed(e.target.checked)} /> Confirm că am dreptul să folosesc imaginile de referință.</label>
      <label className="reach-workspace-wide">Referință privată (PNG, JPG, WebP; maximum 700 KB)<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>{void upload(e.target.files?.[0]);e.target.value=""}} /></label>
      {references.length > 0 && <fieldset className="reach-workspace-wide reach-choice-group reach-media-references"><legend>Alege până la 3 referințe</legend><p>Simularea afișează prima referință; estimarea include toate referințele selectate.</p>{references.map((ref,index)=><label key={ref.id}><input type="checkbox" checked={referenceIds.includes(ref.id)} disabled={!referenceIds.includes(ref.id)&&referenceIds.length>=3} onChange={()=>{setReferenceIds(items=>items.includes(ref.id)?items.filter(id=>id!==ref.id):[...items,ref.id]);changed()}} /> Referința {index+1} · {ref.width} × {ref.height}<img src={ref.url} alt={`Previzualizare referința ${index+1}`} className="reach-media-reference" /></label>)}</fieldset>}
      <div className="reach-workspace-wide reach-workspace-actions"><button type="button" onClick={()=>void send("preview")} disabled={busy||!concept.trim()}>Previzualizează planul</button><button type="button" className="reach-secondary" onClick={()=>void load().catch(e=>setMessage(e.message))} disabled={busy}>Redeschide galeria</button></div>
    </div>
    {preview && <div className="reach-draft-editor"><h3>Plan de simulare</h3><p>Estimare orientativă live: {preview.estimatedCredits} credite; simularea costă 0. Generarea live este dezactivată.</p>{preview.ratioNotice && <p>{preview.ratioNotice}</p>}<ol>{preview.plan.variants.map(v=><li key={v.index}><strong>Varianta {v.index} · {v.preset}</strong><details><summary>Prompt</summary><p>{v.prompt}</p></details></li>)}</ol><button type="button" onClick={()=>void send("simulate")} disabled={busy}>Generează simularea</button></div>}
    {budget && <p>Buget simulat: {budget.available_credits} / {budget.budget_credits} credite disponibile · {budget.confirmed_credits} consumate · {budget.held_credits} rezervate{budget.uncertain ? " · cost incert, generarea este blocată" : ""}</p>}
    <p className="reach-workspace-feedback" role="status">{message}</p>
    {sessions.map(session=><article key={session.id} className="reach-draft-card"><h3>Simulare · <StatusBadge status={session.status} context="media" /></h3><button type="button" className="reach-secondary" disabled={busy} onClick={()=>reopen(session)}>Redeschide configurația</button>{session.status==="partial" && <button type="button" className="reach-secondary" disabled={busy} onClick={()=>void recover(session.id)}>Recuperează imaginile lipsă</button>}<div className="reach-media-grid">{session.assets.map(asset=><div key={asset.id}><img src={asset.url} alt={`Simulare ${asset.index}`} /><p>{asset.width} × {asset.height}</p><button type="button" className="reach-secondary" disabled={busy} onClick={()=>void selectAsset(session.id,asset.id)}>{selected[session.id]===asset.id?"Selectată":"Selectează"}</button>{selected[session.id]===asset.id && <><button type="button" className="reach-secondary" disabled={busy} onClick={()=>void useAsset(asset.id)}>Folosește pentru editare</button><a href={`/api/reach/media/export/?asset=${encodeURIComponent(asset.id)}&ratio=${encodeURIComponent(session.configuration.creative.ratio)}`} download={`cibero-simulare-${asset.index}.png`}>Descarcă PNG</a></>}</div>)}</div></article>)}
  </section>;
}
