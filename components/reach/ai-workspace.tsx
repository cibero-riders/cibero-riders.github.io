"use client";
import { TopicDiscovery } from "./topic-discovery";
import { PlatformControls } from "./platform-controls";
import { defaultPlatformSettings, resolvePlatformPlan, validatePlatformSettings, type PlatformSettings } from "@/lib/reach/platform-controls";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { editorialLengths, editorialVibes, canRequestLength } from "@/lib/reach/creative-flow";
import { NarrativeCarousel } from "@/components/reach/narrative-carousel";
import { VisualConcepts } from "@/components/reach/visual-concepts";
import { EditorialMaster } from "@/components/reach/editorial-master";
import { PostReady } from "@/components/reach/post-ready";
import { platformTextRange, replacePlatformText } from "@/lib/reach/ai-platform-text";
import { StatusBadge } from "@/components/reach/status-badge";
import { audiences, objectives, platforms, type AiSelection } from "@/lib/reach/ai-selection";

type Draft = {
  id: string;
  task_type?: string;
  status?: string;
  input_summary?: string;
  created_at?: string;
  management?: {title:string|null;state:"active"|"archived"|"deleted"};
  output: { platformLocks?: AiSelection["platforms"]; platformSettings?: PlatformSettings | null; content?: string; summary?: string; provider?: string; sessionId?: string | null; recommendations?: string[]; selection?: AiSelection | null };
};
type Editorial = { id:string; body:string; tags:string[]; title:string; category:string };
type HistoryResponse = { managementAvailable?: boolean; generations?: Draft[]; financialBlock?: string | null; error?: string };

function titleFor(draft: Draft) {
  const title = draft.management?.title?.trim() || draft.output.summary?.trim() || draft.input_summary?.trim() || draft.output.content?.trim().split("\n")[0] || "Draft fără titlu";
  return title.length > 100 ? `${title.slice(0, 100)}…` : title;
}

export function AiWorkspace({ mode }: { mode: "simulated" | "live" | "blocked" }) {
  const [step,setStep]=useState<1|2>(1);
  const [sessionId,setSessionId]=useState("");
  useEffect(()=>{const existing=window.sessionStorage.getItem("reach-creative-session");const next=existing || crypto.randomUUID();window.sessionStorage.setItem("reach-creative-session",next);setSessionId(next);},[]);
  const [platformSettings,setPlatformSettings]=useState<PlatformSettings>(defaultPlatformSettings); const [prefsBusy,setPrefsBusy]=useState(false);const prefsEdited=useRef(false);
  const {length,vibe,customVibe}=platformSettings.global;
  function updatePlatformSettings(next:PlatformSettings){prefsEdited.current=true;setPlatformSettings(next)}
  function setLength(value:string){updatePlatformSettings({...platformSettings,global:{...platformSettings.global,length:value}})}
  function setVibe(value:string){updatePlatformSettings({...platformSettings,global:{...platformSettings.global,vibe:value}})}
  function setCustomVibe(value:string){updatePlatformSettings({...platformSettings,global:{...platformSettings.global,customVibe:value}})}
  const [multiplier,setMultiplier]=useState("1×"); const [refinement,setRefinement]=useState(""); const [refineSource,setRefineSource]=useState("");
  const [editorials,setEditorials]=useState<Editorial[]>([]);
  const [carouselDirty,setCarouselDirty]=useState(false); const [carouselSource,setCarouselSource]=useState<Editorial|null>(null);
  const [task, setTask] = useState<"campaign" | "content">("campaign");
  const [language, setLanguage] = useState<"ro" | "en">("ro");
  const [audience, setAudience] = useState<AiSelection["audience"]>(audiences[0]);
  const [angle, setAngle] = useState("");
  const [selectedPlatforms, setPlatforms] = useState<AiSelection["platforms"]>(["Facebook"]);
  const selectedMaterials: AiSelection["materials"] = ["Texte"];
  const [objective, setObjective] = useState<AiSelection["objective"]>("Informare");
  const [brief, setBrief] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [content, setContent] = useState("");
  const currentContentRef=useRef(content);currentContentRef.current=content;const currentDraftRef=useRef(draft);currentDraftRef.current=draft;
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => { if (!cooldown) return; const timer = setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000); return () => clearTimeout(timer); }, [cooldown]);
  const [loading, setLoading] = useState(true);
  const [historyFailed, setHistoryFailed] = useState(false);
  const [financialBlock, setFinancialBlock] = useState<string | null>(null);
  const [history, setHistory] = useState<Draft[]>([]);
  const [managementAvailable,setManagementAvailable]=useState(false); const [query,setQuery]=useState(""); const [historyFilter,setHistoryFilter]=useState("active");
  const combinedBrief = [`Obiectiv: ${objective}`, `Public: ${audience}`, angle.trim() && `Unghi editorial: ${angle.trim()}`, `Setare globală pentru platformele fără setare individuală: ${length} cuvinte.`, vibe !== "Auto" && `Direcție editorială: ${vibe === "Custom" ? customVibe.trim() : vibe}`, refineSource && `Rafinează textul de referință salvat. Țintă de lungime relativă: ${multiplier}. Instrucțiuni: ${refinement}`, brief.trim()].filter(Boolean).join("\n\n");
  const selection: AiSelection = { audience, objective, platforms: selectedPlatforms, materials: selectedMaterials };
  let platformError="";if(selectedPlatforms.length)try{resolvePlatformPlan(platformSettings,selectedPlatforms)}catch(error){platformError=error instanceof Error?error.message:"Setări invalide."}
  const invalidSelection = !selectedPlatforms.length || !selectedMaterials.length || selectedPlatforms.length * selectedMaterials.length > 8 || Boolean(platformError);
  const unavailable = mode === "blocked" || Boolean(financialBlock);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch("/api/reach/ai");
        const body = await response.json() as HistoryResponse;
        if (!response.ok) throw new Error(body.error || "Istoricul nu este disponibil.");
        if (active) { setHistory(body.generations || []); setFinancialBlock(body.financialBlock || null); setManagementAvailable(Boolean(body.managementAvailable)); }
      } catch { if (active) { setHistoryFailed(true); setMessage("Istoricul nu a putut fi încărcat. Reîncarcă pagina pentru a încerca din nou."); } }
      finally { if (active) setLoading(false); }
    }
    void load();
    void fetch("/api/reach/platform-settings").then(async response=>{if(!response.ok)throw Error();return response.json()}).then(data=>{if(active&&!prefsEdited.current&&data.settings)setPlatformSettings(validatePlatformSettings(data.settings))}).catch(()=>{if(active)setMessage("Preferințele platformelor nu au putut fi încărcate.")});

    void fetch("/api/reach/editorial").then(async response => { if (!response.ok) throw Error(); return response.json(); }).then(data => {if(active) setEditorials(data.drafts || []);}).catch(()=>{if(active) setMessage("Drafturile editoriale nu au putut fi încărcate.");});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (draft) document.getElementById("reach-draft-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [draft?.id]);

  async function savePlatformDefaults(){if(prefsBusy)return;try{const settings=validatePlatformSettings(platformSettings);setPrefsBusy(true);const response=await fetch("/api/reach/platform-settings",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(settings)});if(!response.ok)throw Error("Preferințele nu au putut fi salvate.");setMessage("Preferințele implicite au fost salvate.")}catch(error){setMessage(error instanceof Error?error.message:"Preferințele nu au putut fi salvate.")}finally{setPrefsBusy(false)}}
  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || inFlight.current || cooldown > 0 || loading || unavailable || invalidSelection || !sessionId || (vibe === "Custom" && !customVibe.trim()) || !canRequestLength(length) || combinedBrief.length < 20 || combinedBrief.length > 3000) return;
    if (draft && content !== (draft.output.content || "")) { setMessage("Salvează modificările draftului curent înainte de o nouă generare."); return; }
    if (draft && !window.confirm("Draftul curent este păstrat în istoric. Generezi un draft nou?")) return;
    if (mode === "live" && !window.confirm("Această generare poate costa până la 0,02 USD. Confirmi?")) return;
    inFlight.current = true; setCooldown(5); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/reach/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, language, brief: combinedBrief, selection, platformSettings, sessionId, ...(refineSource ? {sourceGenerationId:refineSource} : {}) }) });
      const body = await response.json() as { error?: string; generation?: Draft; simulated?: boolean; nextAttemptBlock?: string };
      if (body.nextAttemptBlock) setFinancialBlock(body.nextAttemptBlock);
      if (!response.ok || !body.generation || typeof body.simulated !== "boolean") throw new Error(body.error || "Generarea nu a reușit.");
      const created = { task_type: task, status: "draft", input_summary: combinedBrief, created_at: new Date().toISOString(), ...body.generation };
      setDraft(created); setStep(2); setHistory((items) => [created, ...items.filter((item) => item.id !== created.id)]); setContent(created.output.content || "");
      setMessage(body.simulated ? "Draftul simulat a fost salvat și poate fi editat." : "Draftul a fost salvat și poate fi editat.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Generarea nu a reușit."); }
    finally { inFlight.current = false; setBusy(false); }
  }

  useEffect(() => { if (!draft || content === (draft.output.content || "")) return; const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; }; window.addEventListener("beforeunload",warn); return () => window.removeEventListener("beforeunload",warn); }, [draft,content]);

  function openDraft(item: Draft) {
    if (draft && content !== (draft.output.content || "") && !window.confirm("Ai modificări nesalvate. Deschizi alt draft?")) return;
    if(item.output.platformSettings){try{setPlatformSettings(validatePlatformSettings(item.output.platformSettings))}catch{setMessage("Setările salvate ale platformelor nu sunt valide.");return;}}
    if(item.output.sessionId){setSessionId(item.output.sessionId);window.sessionStorage.setItem("reach-creative-session",item.output.sessionId);}
    setDraft(item); setStep(2); setContent(item.output.content || ""); setMessage("");
  }

  async function setPlatformLock(platform:AiSelection["platforms"][number],locked:boolean){
    const current=draft;if(!current||busy||inFlight.current)return;if(content!==(current.output.content||"")){setMessage("Salvează modificările înainte de a schimba blocarea.");return;}
    if(!window.confirm(locked?`Blochezi textul aprobat pentru ${platform}?`:`Deblochezi textul ${platform} pentru editare?`))return;
    inFlight.current=true;setBusy(true);try{const response=await fetch("/api/reach/platform-lock",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:current.id,platform,locked})});const body=await response.json() as {error?:string;locks?:AiSelection["platforms"]};if(!response.ok||!Array.isArray(body.locks))throw Error(body.error||"Blocarea nu a putut fi modificată.");const updated={...current,output:{...current.output,platformLocks:body.locks}};setDraft(updated);setHistory(items=>items.map(item=>item.id===updated.id?updated:item));setMessage(locked?`Textul ${platform} este blocat.`:`Textul ${platform} a fost deblocat.`)}catch(error){setMessage(error instanceof Error?error.message:"Blocarea nu a putut fi modificată.")}finally{inFlight.current=false;setBusy(false)}
  }
  async function regeneratePlatform(platform:AiSelection["platforms"][number]){
    const currentDraft=draft,selected=currentDraft?.output.selection;if(!currentDraft||!selected||busy||inFlight.current||cooldown>0||unavailable)return;
    if(currentDraft.output.platformLocks?.includes(platform)){setMessage("Deblochează textul aprobat înainte de regenerare.");return;}
    if(selected.materials.length!==1||selected.materials[0]!=="Texte"){setMessage("Regenerarea individuală este disponibilă pentru drafturile exclusiv text.");return;}
    if(content!==(currentDraft.output.content||"")){setMessage("Salvează modificările înainte de regenerare.");return;}
    const range=platformTextRange(content,platform,selected.platforms,selected.materials);if(!range){setMessage("Textul platformei nu poate fi identificat în siguranță.");return;}
    const current=content.slice(range.start,range.end),available=6000-(content.length-current.length);
    try{const estimate=resolvePlatformPlan(platformSettings,[platform]).estimated;if(estimate>available)throw Error("Lungimea selectată poate depăși limita cumulată de 6.000 de caractere; scurtează alte texte sau alege o lungime mai mică.");}catch(error){setMessage(error instanceof Error?error.message:"Setări invalide.");return;}
    const single:AiSelection={...selected,platforms:[platform],materials:["Texte"]};
    const requestBrief=`Regenerează exclusiv textul pentru ${platform}, păstrând sensul editorial și fără promisiuni inventate. Textul actual: ${current}`;
    if(requestBrief.length>3000){setMessage("Textul este prea lung pentru regenerare în siguranță; scurtează-l înainte de a continua.");return;}
    if(!window.confirm(mode==="live"?`Regenerezi doar textul ${platform}? Cost maxim: 0,02 USD.`:`Regenerezi doar textul ${platform} în modul simulat?`))return;
    inFlight.current=true;setCooldown(5);setBusy(true);setMessage("");
    try{const response=await fetch("/api/reach/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({task:"content",language,brief:requestBrief,selection:single,platformSettings,...(currentDraft.output.sessionId?{sessionId:currentDraft.output.sessionId}:{})})});const body=await response.json() as {error?:string;generation?:Draft;simulated?:boolean;nextAttemptBlock?:string};if(body.nextAttemptBlock)setFinancialBlock(body.nextAttemptBlock);if(!response.ok||!body.generation||typeof body.simulated!=="boolean")throw Error(body.error||"Regenerarea nu a reușit.");const generated=body.generation.output.content||"",part=platformTextRange(generated,platform,[platform],["Texte"]);if(!part)throw Error("Răspunsul nu conține un text valid pentru platforma aleasă.");if(currentDraftRef.current?.id!==currentDraft.id||currentContentRef.current!==content)throw Error("Draftul s-a modificat în timpul cererii; rezultatul nu a fost aplicat.");const next=replacePlatformText(content,platform,selected.platforms,selected.materials,generated.slice(part.start,part.end));setContent(next);setMessage(body.simulated?`Textul ${platform} a fost regenerat în modul simulat; salvează modificările.`:`Textul ${platform} a fost regenerat; salvează modificările.`)}catch(error){setMessage(error instanceof Error?error.message:"Regenerarea nu a reușit.")}finally{inFlight.current=false;setBusy(false)}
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

  const variants = history.filter(item => item.output.sessionId && item.output.sessionId === draft?.output.sessionId);
  const approved = draft ? editorials.find(item => item.category === "creative-editorial-v1" && item.tags.includes(`generation:${draft.id}`) && item.body === content) : undefined;
  useEffect(()=>{if(!carouselDirty)setCarouselSource(approved ?? null)},[approved,carouselDirty]);
  async function approve() {
    if (!draft || busy) return;
    if (content !== (draft.output.content || "")) { setMessage("Salvează modificările înainte de aprobare."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/reach/editorial", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({generationId:draft.id})});
      const body = await response.json(); if (!response.ok || !body.draft) throw Error(body.error || "Aprobarea nu a putut fi salvată.");
      setEditorials(items => [body.draft,...items]); setMessage("Draftul editorial a fost creat și salvat.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Aprobarea nu a putut fi salvată."); } finally {setBusy(false);}
  }
  async function manageDraft(item:Draft,action:"rename"|"archive"|"restore"|"delete"|"duplicate") {
    if(busy || !managementAvailable) return;
    if(draft?.id===item.id && content !== (draft.output.content || "")){setMessage("Salvează modificările înainte de această operațiune.");return;}
    if(action==="delete" && !window.confirm("Ștergi această variantă din istoric? Evidența financiară rămâne păstrată.")) return;
    let title:string|undefined; if(action==="rename"){const value=window.prompt("Numele variantei",titleFor(item)); if(value===null)return; title=value.trim();if(title.length<2 || title.length>200){setMessage("Numele trebuie să aibă între 2 și 200 de caractere.");return;}}
    setBusy(true);try {const response=await fetch("/api/reach/ai",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:item.id,action,...(title?{title}:{})})});const result=await response.json();if(!response.ok)throw Error(result.error||"Operațiunea a eșuat.");const refresh=await fetch("/api/reach/ai");const body=await refresh.json();if(!refresh.ok)throw Error("Istoricul nu a putut fi actualizat.");setHistory(body.generations||[]);if(action==="delete" && draft?.id===item.id){setDraft(null);setContent("");setStep(1);}setMessage("Modificarea a fost salvată.");}catch(error){setMessage(error instanceof Error?error.message:"Operațiunea a eșuat.");}finally{setBusy(false);}
  }
  const filteredHistory=history.filter(item => (historyFilter === "archived" ? item.management?.state === "archived" : item.management?.state !== "archived") && `${titleFor(item)} ${item.output.content || ""}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  async function manageEditorial(item:Editorial,action:"rename"|"archive"|"restore"|"delete"|"duplicate") {
    if(busy)return;if(action==="delete"&&!window.confirm("Ștergi draftul editorial? Evidența financiară și fișierele rămân păstrate."))return;
    let title:string|undefined;if(action==="rename"){const value=window.prompt("Numele draftului",item.title);if(value===null)return;title=value.trim();if(title.length<2||title.length>200){setMessage("Numele trebuie să aibă între 2 și 200 de caractere.");return;}}
    setBusy(true);try{const response=await fetch("/api/reach/editorial",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:item.id,action,...(title?{title}:{})})});const result=await response.json();if(!response.ok)throw Error(result.error||"Operațiunea a eșuat.");const refresh=await fetch("/api/reach/editorial");if(!refresh.ok)throw Error("Lista drafturilor nu a putut fi actualizată.");setEditorials((await refresh.json()).drafts||[]);setMessage("Draftul editorial a fost actualizat.");}catch(error){setMessage(error instanceof Error?error.message:"Operațiunea a eșuat.");}finally{setBusy(false);}
  }
  function chooseVisual(direction: string) {
    const clean = direction.replace(/\s+/g, " ").trim();
    const base = content.replace(/\n?Direcție vizuală aleasă: [^\n]*/g, "").trimEnd();
    const next = clean ? `${base}\n\nDirecție vizuală aleasă: ${clean}` : base;
    if (next.length > 6000) { setMessage("Scurtează draftul înainte de a selecta direcția vizuală."); return; }
    setContent(next); setMessage("Direcția vizuală a fost aleasă. Salvează modificările.");
  }

  return <div className="reach-workspace">
    <div className="reach-workspace-intro"><div><h2>{task === "campaign" ? "Creează o campanie" : "Creează o postare"}</h2><p className="reach-guidance">Spune-ne ce vrei să comunici. Poți ajusta textul după generare.</p></div><span className={`reach-mode reach-mode--${unavailable ? "blocked" : mode}`}>{mode === "blocked" ? "Mod live · blocat" : unavailable ? `${mode === "live" ? "Mod live" : "Mod simulat"} · indisponibil` : mode === "live" ? "Mod live · poate implica costuri" : "Mod simulat"}</span></div>
    {unavailable && <div className="reach-workspace-block"><p>Generarea nu este disponibilă momentan. Drafturile existente pot fi consultate și editate.</p>{financialBlock && <details><summary>Detalii pentru administrator</summary><p>{financialBlock}</p></details>}</div>}
    {step === 1 && <TopicDiscovery mode={mode} unavailable={unavailable} busy={busy} onChoose={(title, idea) => { if ((angle.trim() || brief.trim()) && !window.confirm("Înlocuiești ideea curentă din formular?")) return; setAngle(title); setBrief(idea); setStep(1); }} />}
    <nav aria-label="Pași creativi"><button type="button" className="reach-secondary" onClick={()=>{if(draft && content !== (draft.output.content || "") && !window.confirm("Ai modificări nesalvate. Începi o idee nouă?"))return;const next=crypto.randomUUID();window.sessionStorage.setItem("reach-creative-session",next);setSessionId(next);setDraft(null);setContent("");setRefineSource("");setStep(1);}}>Idee nouă</button> <button type="button" className="reach-secondary" onClick={()=>setStep(1)}>1. Idee</button> <button type="button" className="reach-secondary" disabled={!draft} onClick={()=>setStep(2)}>2. Explorare</button></nav>
    <form className="reach-form reach-workspace-form" onSubmit={generate} style={{display:step === 1 ? undefined : "none"}}>
      <fieldset className="reach-choice-group"><legend>Tip de conținut</legend><div className="reach-choices">{([["campaign", "Campanie"], ["content", "Postare individuală"]] as const).map(([value, label]) => <label key={value}><input type="radio" name="task" checked={task === value} onChange={() => setTask(value)} />{label}</label>)}</div></fieldset>
      <fieldset className="reach-choice-group"><legend>Limba</legend><div className="reach-choices">{([["ro", "Română"], ["en", "English"]] as const).map(([value, label]) => <label key={value}><input type="radio" name="language" checked={language === value} onChange={() => setLanguage(value)} />{label}</label>)}</div></fieldset>
      <fieldset className="reach-choice-group reach-workspace-wide"><legend>Public țintă</legend><div className="reach-choices">{audiences.map(value => <label key={value}><input type="radio" name="audience" checked={audience === value} onChange={() => setAudience(value)} />{value}</label>)}</div></fieldset>
      <fieldset className="reach-choice-group reach-workspace-wide"><legend>Obiectiv</legend><div className="reach-choices">{objectives.map(value => <label key={value}><input type="radio" name="objective" checked={objective === value} onChange={() => setObjective(value)} />{value}</label>)}</div></fieldset>
      <fieldset className="reach-choice-group"><legend>Platforme</legend><div className="reach-choices">{platforms.map(value => <label key={value}><input type="checkbox" checked={selectedPlatforms.includes(value)} onChange={() => setPlatforms(items => items.includes(value) ? items.filter(x => x !== value) : [...items, value])} />{value}</label>)}</div></fieldset>
      <label>Lungime<select value={length} onChange={event=>setLength(event.target.value)}>{editorialLengths.map(value=><option key={value}>{value}</option>)}</select></label>
      <details className="reach-workspace-wide"><summary>Opțiuni creative avansate</summary><label>Vibe editorial<select value={vibe} onChange={event=>setVibe(event.target.value)}>{editorialVibes.map(value=><option key={value}>{value}</option>)}</select></label>{vibe === "Custom" && <label>Descrie vibe-ul<input value={customVibe} maxLength={200} onChange={event=>setCustomVibe(event.target.value)} /></label>}</details>
      {!canRequestLength(length) && <p className="reach-workspace-error reach-workspace-wide">Această lungime necesită stocare extinsă. Generarea este blocată până când textul poate fi salvat integral.</p>}
      <label className="reach-workspace-wide">Instrucțiuni globale <span>opțional</span><textarea rows={2} maxLength={500} value={platformSettings.global.instructions} onChange={event=>updatePlatformSettings({...platformSettings,global:{...platformSettings.global,instructions:event.target.value}})}/></label>
      <PlatformControls settings={platformSettings} onChange={updatePlatformSettings} selected={selectedPlatforms} onSave={()=>void savePlatformDefaults()} busy={prefsBusy} />
      <label>Unghi editorial <span>opțional</span><input value={angle} onChange={(event) => setAngle(event.target.value)} maxLength={300} placeholder="Perspectiva sau mesajul principal" /></label>
      <label className="reach-workspace-wide">Brief opțional<textarea value={brief} onChange={(event) => setBrief(event.target.value)} maxLength={3000} rows={5} placeholder="Adaugă context și detalii, dacă dorești." /><small>Toate detaliile pot avea împreună cel mult 3.000 de caractere.</small></label>
      {combinedBrief.length > 3000 && <p className="reach-workspace-error reach-workspace-wide">Scurtează textul: ai depășit limita de 3.000 de caractere.</p>}
      {platformError && <p className="reach-workspace-error reach-workspace-wide">{platformError}</p>}
      {invalidSelection && <p className="reach-workspace-error reach-workspace-wide">Alege cel puțin o platformă și un material, maximum 8 combinații platformă-material.</p>}
      <div className="reach-workspace-wide reach-workspace-actions"><button type="submit" disabled={busy || cooldown > 0 || loading || unavailable || invalidSelection || (vibe === "Custom" && !customVibe.trim()) || !canRequestLength(length) || combinedBrief.length < 20 || combinedBrief.length > 3000}>{busy ? "Se lucrează…" : cooldown > 0 ? `Așteaptă ${cooldown} s` : task === "campaign" ? "Generează campania" : "Generează draft"}</button><span>Drafturile necesită verificare umană.</span></div>
    </form>
    <p className="reach-workspace-feedback" role="status" aria-live="polite">{message}</p>
    {draft && step === 2 && <section className="reach-draft-editor" id="reach-draft-editor" aria-labelledby="reach-editor-title"><div className="reach-workspace-section-heading"><div><h2 id="reach-editor-title">Editează draftul</h2><p>{titleFor(draft)}</p></div><StatusBadge status={draft.status || "draft"} context="content" /></div>{draft.output.provider === "simulated" && <p>Simulare — material de test, nu conținut publicabil.</p>}{draft.output.provider === "manual_copy" && <p>Copie manuală — nu a fost efectuată o nouă generare AI.</p>}<div className="reach-workspace-actions"><button type="button" className="reach-secondary" disabled={busy || variants.findIndex(item=>item.id===draft.id)<=0} onClick={()=>openDraft(variants[variants.findIndex(item=>item.id===draft.id)-1])}>Varianta anterioară</button><button type="button" className="reach-secondary" disabled={busy || variants.findIndex(item=>item.id===draft.id)<0 || variants.findIndex(item=>item.id===draft.id)>=variants.length-1} onClick={()=>openDraft(variants[variants.findIndex(item=>item.id===draft.id)+1])}>Varianta următoare</button><button type="button" className="reach-secondary" onClick={()=>{setRefineSource("");setStep(1);}}>Pregătește altă variantă</button></div><details><summary>Rafinează această variantă</summary><label>Vibe<select value={vibe} onChange={event=>setVibe(event.target.value)}>{editorialVibes.map(value=><option key={value}>{value}</option>)}</select></label><label>Lungime relativă<select value={multiplier} onChange={event=>setMultiplier(event.target.value)}>{["0,5×","0,75×","1×","2×","3×"].map(value=><option key={value}>{value}</option>)}</select></label><label>Instrucțiuni<textarea value={refinement} onChange={event=>setRefinement(event.target.value)} maxLength={500}/></label><button type="button" className="reach-secondary" onClick={()=>{if(content !== (draft.output.content || "")){setMessage("Salvează modificările înainte de rafinare.");return;} setRefineSource(draft.id);setStep(1);setMessage("Verifică opțiunile și confirmă explicit generarea variantei.");}}>Pregătește rafinarea</button></details><div className="reach-workspace-actions"></div><label htmlFor="reach-draft-content">Conținut</label><textarea id="reach-draft-content" disabled={busy||Boolean(draft.output.platformLocks?.length)} value={content} onChange={(event) => setContent(event.target.value)} maxLength={6000} rows={12} />
      {draft.output.recommendations && draft.output.recommendations.length >= 2 && (draft.output.selection?.materials.includes("Concepte vizuale") || (!draft.output.selection && draft.task_type === "content") ? <fieldset className="reach-visual-choices" disabled={busy||Boolean(draft.output.platformLocks?.length)}><legend>Direcție vizuală</legend>{draft.output.recommendations.slice(0, 5).map((direction, index) => { const clean = direction.replace(/\s+/g, " ").trim(); return <label key={`${index}-${clean}`}><input type="radio" name="visual-direction" checked={content.match(/(?:^|\n)Direcție vizuală aleasă: ([^\n]*)/)?.[1] === clean} onChange={() => chooseVisual(clean)} /><span>{clean}</span></label>; })}<p className="reach-guidance">Selecția se păstrează în draft după salvare.</p></fieldset> : <div><h3>Unghiuri creative</h3><ul>{draft.output.recommendations.slice(0, 5).map((direction, index) => <li key={index}>{direction}</li>)}</ul></div>)}
      {draft.output.selection?.materials.includes("Texte") && draft.output.selection.platforms.map(platform => { const range=platformTextRange(content,platform,draft.output.selection!.platforms,draft.output.selection!.materials); if(!range) return null; const text=content.slice(range.start,range.end); return <div key={platform}><label>{platform}<textarea disabled={busy||Boolean(draft.output.platformLocks?.includes(platform))} value={text} rows={5} onChange={event=>{const next=content.slice(0,range.start)+event.target.value+content.slice(range.end);if(next.length>6000){setMessage("Textul depășește limita de 6000 de caractere; scurtează conținutul înainte de salvare.");return;}setContent(next);}} /></label><button type="button" className="reach-secondary" disabled={busy} onClick={()=>void setPlatformLock(platform,!draft.output.platformLocks?.includes(platform))}>{draft.output.platformLocks?.includes(platform)?`Deblochează ${platform}`:`Blochează ${platform}`}</button><button type="button" className="reach-secondary" disabled={busy||cooldown>0||unavailable||Boolean(draft.output.platformLocks?.includes(platform))} onClick={()=>void regeneratePlatform(platform)}>Regenerează {platform}</button><button type="button" className="reach-secondary" onClick={()=>void navigator.clipboard.writeText(text).then(()=>setMessage(`Textul ${platform} a fost copiat.`)).catch(()=>setMessage("Copierea nu este disponibilă."))}>Copiază {platform}</button></div>; })}
      <div className="reach-workspace-actions"><button type="button" className="reach-secondary" onClick={()=>void approve()} disabled={busy || Boolean(approved)}>Aprobă textul și creează draft</button><button type="button" onClick={() => void save()} disabled={busy}>Salvează modificările</button><button type="button" className="reach-secondary" onClick={() => void navigator.clipboard.writeText(content).then(() => setMessage("Text copiat.")).catch(() => setMessage("Copierea nu este disponibilă."))}>Copiază</button><button type="button" className="reach-secondary" onClick={() => { const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = "cibero-draft.txt"; link.click(); URL.revokeObjectURL(url); }}>Exportă TXT</button></div></section>}
    <section className="reach-draft-history"><h2>Drafturi editoriale aprobate</h2>{editorials.filter(item=>(historyFilter === "archived" ? item.category === "creative-editorial-archived-v1" : item.category === "creative-editorial-v1") && `${item.title} ${item.body}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).map(item=><article className="reach-draft-card" key={item.id}><strong>{item.title}</strong><p>{item.body.slice(0,160)}</p><details><summary aria-label={`Acțiuni pentru ${item.title}`}>⋯</summary><button type="button" disabled={busy} onClick={()=>void manageEditorial(item,"rename")}>Redenumește</button><button type="button" disabled={busy} onClick={()=>void manageEditorial(item,"duplicate")}>Duplică</button>{item.category === "creative-editorial-archived-v1" ? <button type="button" disabled={busy} onClick={()=>void manageEditorial(item,"restore")}>Restaurează</button> : <button type="button" disabled={busy} onClick={()=>void manageEditorial(item,"archive")}>Arhivează</button>}<button type="button" disabled={busy} onClick={()=>void manageEditorial(item,"delete")}>Șterge</button></details></article>)}</section>
    {carouselSource && <>{carouselDirty && approved?.id !== carouselSource.id && <p>Carouselul nesalvat aparține versiunii editoriale anterioare.</p>}<NarrativeCarousel source={carouselSource} mode={unavailable ? "blocked" : mode} onDirtyChange={setCarouselDirty} /></>}
    {approved && <VisualConcepts source={approved} mode={unavailable ? "blocked" : mode} selection={draft?.output.selection} />}
    <EditorialMaster />
    <PostReady aiCaption={approved ? approved.body : ""} aiCaptions={approved ? draft?.output.selection?.platforms.flatMap(platform => { const range=platformTextRange(content,platform,draft.output.selection!.platforms,draft.output.selection!.materials); return range ? [{platform,text:content.slice(range.start,range.end)}] : []; }) ?? [] : []} />
    <section className="reach-draft-history" aria-labelledby="reach-history-title"><div className="reach-workspace-section-heading"><div><h2 id="reach-history-title">Drafturile tale</h2><p className="reach-guidance">Deschide un draft pentru a continua editarea.</p></div><span>{history.length} {history.length === 1 ? "draft" : "drafturi"}</span></div>
      <label>Caută variante<input value={query} onChange={event=>setQuery(event.target.value)} /></label><label>Filtru<select value={historyFilter} onChange={event=>setHistoryFilter(event.target.value)}><option value="active">Variante active</option><option value="archived">Arhivate</option></select></label>{!managementAvailable && <small>Gestionarea avansată este indisponibilă până la actualizarea bazei de date.</small>}
      {loading ? <p>Se încarcă drafturile…</p> : historyFailed && history.length === 0 ? <div className="reach-draft-empty">Istoricul nu este disponibil momentan.</div> : history.length === 0 ? <div className="reach-draft-empty">Nu ai încă drafturi. <span className="reach-guidance">Primul va apărea aici după generare.</span></div> : <div className="reach-draft-list">{filteredHistory.map((item) => <article className="reach-draft-card" key={item.id}><div className="reach-draft-card-header"><div><p className="reach-draft-meta">{item.task_type === "campaign" ? "Campanie" : item.task_type === "content" ? "Conținut" : "Draft"} · {item.created_at && !Number.isNaN(Date.parse(item.created_at)) ? new Date(item.created_at).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" }) : "Dată indisponibilă"}</p><h3>{titleFor(item)}</h3></div><StatusBadge status={item.status || "draft"} context="content" /></div><p className="reach-draft-preview">{item.output.content?.trim() || "Acest draft nu conține încă text."}</p><button type="button" className="reach-secondary" onClick={() => openDraft(item)} disabled={busy}>Deschide draftul</button>{managementAvailable && <details><summary aria-label={`Acțiuni pentru ${titleFor(item)}`}>⋯</summary><button type="button" onClick={()=>void manageDraft(item,"rename")}>Redenumește</button><button type="button" onClick={()=>void manageDraft(item,"duplicate")}>Duplică</button>{item.management?.state === "archived" ? <button type="button" onClick={()=>void manageDraft(item,"restore")}>Restaurează</button> : <button type="button" onClick={()=>void manageDraft(item,"archive")}>Arhivează</button>}<button type="button" onClick={()=>void manageDraft(item,"delete")}>Șterge</button></details>}</article>)}</div>}
    </section>
  </div>;
}
