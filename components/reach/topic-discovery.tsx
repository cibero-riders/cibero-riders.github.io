"use client";
import { useEffect, useRef, useState } from "react";
import { topicCategories, topicFormats, topicFromSuggestion } from "@/lib/reach/topics";

type Topic = { id: string; title: string; body: string; category: string; tags: string[] };
const categories: readonly string[] = topicCategories;
const formats: readonly string[] = topicFormats;
export function TopicDiscovery({mode, unavailable, busy, onChoose}:{mode:"simulated"|"live"|"blocked"; unavailable:boolean; busy:boolean; onChoose:(title:string,brief:string)=>void}) {
  const [category,setCategory]=useState(categories[0]);
  const [format,setFormat]=useState(formats[0]);
  const [audience,setAudience]=useState("Curieri și antreprenori");
  const [balance,setBalance]=useState("echilibrat");
  const [items,setItems]=useState<Topic[]>([]);
  const [suggestions,setSuggestions]=useState<string[]>([]);
  const [title,setTitle]=useState("");
  const [brief,setBrief]=useState("");
  const [working,setWorking]=useState(false);
  const [error,setError]=useState("");
  const flight=useRef(false);
  const [cooldown,setCooldown]=useState(0);
  useEffect(()=>{void fetch("/api/reach/topics").then(async r=>{if(!r.ok)throw Error();return r.json();}).then(v=>setItems(v.items||[])).catch(()=>setError("Ideile salvate nu sunt disponibile."));},[]);
  useEffect(()=>{if(!cooldown)return;const t=setTimeout(()=>setCooldown(x=>x-1),1000);return()=>clearTimeout(t);},[cooldown]);
  async function generate(){
    if(working || busy || flight.current || cooldown || unavailable || !audience.trim())return;
    if(mode === "live" && !window.confirm("Generarea poate costa până la 0,02 USD. Confirmi?"))return;
    flight.current=true;setWorking(true);setCooldown(5);setError("");
    try {
      const previous=items.slice(0,8).map(x=>x.title).join("; ");
      const counts=categories.map(c=>`${c}: ${items.filter(item=>item.category==="topic-saved-v1" && item.tags?.includes(`topic-category:${c}`)).length}`).join(", ");
      const prompt=`Propune 2–5 teme editoriale distincte, fiecare cu titlu, unghi și brief concis. Categoria: ${category}. Public: ${audience.trim()}. Format recomandat: ${format}. Echilibru editorial: ${balance}. Numărul ideilor salvate pe categorii (nu dovadă de publicare): ${counts}. Evită repetarea ideilor deja salvate sau respinse: ${previous || "nu există istoric disponibil"}. Pentru știri nu inventa fapte și cere verificarea surselor. Nu genera materiale finale.`;
      const response=await fetch("/api/reach/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({task:"campaign",language:"ro",brief:prompt,topicDiscovery:true})});
      const result=await response.json();
      if(!response.ok || !Array.isArray(result.generation?.output?.recommendations))throw Error(result.error||"Sugestiile nu sunt disponibile.");
      setSuggestions(result.generation.output.recommendations.filter((x:unknown):x is string=>typeof x==="string" && x.trim().length>0));
      if(result.simulated)setError("Sugestii simulate, pentru testare.");
    } catch(e){setError(e instanceof Error?e.message:"Generarea a eșuat.");}finally{flight.current=false;setWorking(false);}
  }
  async function save(t:string,b:string,state:"saved"|"rejected"){
    if(working || busy)return;setWorking(true);setError("");
    try {const response=await fetch("/api/reach/topics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:t.slice(0,200),brief:b,state,topicCategory:category,format})});const result=await response.json();if(!response.ok)throw Error(result.error||"Salvarea a eșuat.");setItems(x=>[result.item,...x]);setSuggestions(x=>x.filter(s=>s!==b));}
    catch(e){setError(e instanceof Error?e.message:"Salvarea a eșuat.");}finally{setWorking(false);}
  }
  return <details className="reach-choice-group"><summary>Descoperă teme editoriale</summary>
    <div className="reach-form reach-workspace-form"><label>Categorie<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Public țintă<input value={audience} maxLength={200} onChange={e=>setAudience(e.target.value)}/></label>
    <label>Format sugerat<select value={format} onChange={e=>setFormat(e.target.value)}>{formats.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Echilibru editorial<select value={balance} onChange={e=>setBalance(e.target.value)}><option value="echilibrat">Echilibrat</option><option value="accent pe categoria aleasă">Accent pe categoria aleasă</option></select></label></div>
    <p>Se folosesc exemplele marcate utilizate din memoria de conținut. Repetițiile și știrile necesită verificare umană.</p>
    <button type="button" disabled={unavailable||busy||working||cooldown>0||!audience.trim()} onClick={()=>void generate()}>{working?"Se lucrează…":cooldown?`Așteaptă ${cooldown} s`:suggestions.length?"Explorează alternative":"Sugerează teme"}</button>
    {error && <p role="status">{error}</p>}
    {suggestions.map((idea,index)=><div className="reach-choice-group" key={`${index}-${idea}`}><p>{idea}</p><button type="button" className="reach-secondary" onClick={()=>{const selected=topicFromSuggestion(idea);setTitle(selected.title);setBrief(selected.brief);}}>Editează și selectează</button> <button type="button" className="reach-secondary" disabled={working||busy} onClick={()=>void save(idea,idea,"rejected")}>Respinge</button></div>)}
    <div className="reach-form reach-workspace-form"><label>Titlu sau idee proprie<input value={title} maxLength={200} onChange={e=>setTitle(e.target.value)}/></label>
    <label>Unghi și brief<textarea value={brief} maxLength={3000} rows={3} onChange={e=>setBrief(e.target.value)}/></label></div>
    <div className="reach-workspace-actions"><button type="button" disabled={!title.trim()||!brief.trim()} onClick={()=>onChoose(title,brief)}>Continuă în Creative Playground</button><button type="button" className="reach-secondary" disabled={working||busy||title.trim().length<2||brief.trim().length<2} onClick={()=>void save(title,brief,"saved")}>Salvează ideea</button></div>
    {items.some(x=>x.category==="topic-saved-v1") && <details><summary>Idei salvate</summary>{items.filter(x=>x.category==="topic-saved-v1").map(item=><div key={item.id}><strong>{item.title}</strong> <button type="button" className="reach-secondary" onClick={()=>onChoose(item.title,item.body)}>Folosește</button></div>)}</details>}
  </details>;
}
