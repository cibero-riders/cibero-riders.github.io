"use client";
import { useEffect, useState } from "react";
import { GraphicEditor } from "@/components/reach/graphic-editor";

type Post={id:string;brief:string;caption:string;hasImage:boolean;updatedAt:string};
const initialBrief="Sub-flote, independență și evoluție — Pe traseu. La birou. Sau ambele.";
export function PostReady({aiCaption,aiCaptions=[]}:{aiCaption:string;aiCaptions?:{platform:string;text:string}[]}) {
  const [aiPlatform,setAiPlatform]=useState("");
  const [graphicDirty,setGraphicDirty]=useState(false);
  const [format,setFormat]=useState("4:5"); const [fit,setFit]=useState("original"); const [localPreview,setLocalPreview]=useState("");
  const [id,setId]=useState(""); const [brief,setBrief]=useState(initialBrief); const [caption,setCaption]=useState("");
  const [image,setImage]=useState<File|null>(null); const [hasImage,setHasImage]=useState(false);
  useEffect(()=>{ if(!image){setLocalPreview("");return;} const url=URL.createObjectURL(image); setLocalPreview(url); return ()=>URL.revokeObjectURL(url); },[image]);
  const [posts,setPosts]=useState<Post[]>([]); const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false); const [saved,setSaved]=useState(false); const [version,setVersion]=useState(0);
  async function load() { const response=await fetch("/api/reach/post-ready/"); if(!response.ok) throw Error("Istoricul postărilor nu este disponibil."); const data=await response.json(); setPosts(data.posts); }
  useEffect(()=>{setId(crypto.randomUUID()); void load().catch(()=>setMessage("Istoricul postărilor nu este disponibil."));},[]);
  function open(post:Post) { if((graphicDirty || (!saved && (caption.trim()||image))) && !window.confirm("Ai modificări nesalvate. Deschizi alt draft?")) return; setGraphicDirty(false); setId(post.id); setBrief(post.brief); setCaption(post.caption); setHasImage(post.hasImage); setImage(null); setSaved(true); setVersion(x=>x+1); setMessage(""); }
  function fresh() { if((graphicDirty || (!saved && (caption.trim()||image))) && !window.confirm("Ai modificări nesalvate. Începi un draft nou?")) return; setGraphicDirty(false); setId(crypto.randomUUID()); setBrief(initialBrief); setCaption(""); setImage(null); setHasImage(false); setSaved(false); setMessage(""); }
  async function save() {
    if(busy||!id) return; if(image && image.size>3_000_000) {setMessage("Imaginea depășește 3 MB. Alege un fișier mai mic."); return;} setBusy(true); setMessage("");
    try { const form=new FormData(); form.set("id",id); form.set("brief",brief); form.set("caption",caption); if(image) form.set("image",image);
      const response=await fetch("/api/reach/post-ready/",{method:"POST",body:form}); const data=await response.json(); if(!response.ok) throw Error(data.error||"Salvarea a eșuat.");
      setHasImage(data.hasImage); setImage(null); setSaved(true); setVersion(x=>x+1); await load(); setMessage("Draftul a fost salvat privat.");
    } catch(error) { setMessage(error instanceof Error?error.message:"Salvarea a eșuat."); } finally {setBusy(false);}
  }
  return <section className="reach-workspace reach-draft-history" aria-labelledby="post-ready-title">
    <h2 id="post-ready-title">Prima postare</h2><p>Pregătește manual un caption și o imagine pentru Facebook sau Instagram. Publicarea rămâne manuală.</p>
    <div className="reach-form reach-workspace-form">
      <label className="reach-workspace-wide">Brief<input value={brief} maxLength={200} onChange={e=>{setBrief(e.target.value);setSaved(false)}} /></label>
      <label className="reach-workspace-wide">Caption<textarea value={caption} maxLength={6000} rows={7} onChange={e=>{setCaption(e.target.value);setSaved(false)}} placeholder="Scrie sau lipește aici textul postării." /></label>
      {aiCaption && <div className="reach-workspace-wide">{aiCaptions.length>0 && <label>Platformă pentru caption<select value={aiPlatform} onChange={e=>setAiPlatform(e.target.value)}><option value="">{aiCaptions[0].platform} (implicit)</option>{aiCaptions.map(item=><option key={item.platform} value={item.platform}>{item.platform}</option>)}<option value="__all">Conținut integral</option></select></label>}<button type="button" className="reach-secondary" onClick={()=>{const selected=aiPlatform==="__all"?aiCaption:(aiCaptions.find(item=>item.platform===aiPlatform)??aiCaptions[0])?.text ?? aiCaption;if(caption && caption!==selected && !window.confirm("Înlocuiești captionul curent?")) return;setCaption(selected);setSaved(false);}}>Folosește textul draftului AI deschis</button></div>}
      <label className="reach-workspace-wide">Imagine proprie (PNG, JPG, WebP; maximum 3 MB)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{setImage(e.target.files?.[0]??null);setSaved(false)}} /></label>
      <label className="reach-workspace-wide">Format<select value={format} onChange={e=>setFormat(e.target.value)}><option value="4:5">4:5 — postare verticală</option><option value="9:16">9:16 — story / reel</option><option value="1:1">1:1 — pătrat</option></select></label>
      <label className="reach-workspace-wide">Încadrare imagine<select value={fit} onChange={e=>setFit(e.target.value)}><option value="contain">Întreaga imagine</option><option value="cover">Umple cadrul (decupare)</option><option value="original">Proporții originale</option></select></label>
      {localPreview && <div className="reach-workspace-wide"><p>Previzualizare înainte de salvare</p><div style={{width:280,maxWidth:"100%",aspectRatio:fit === "original" ? undefined : format.replace(":", " / "),position:"relative",overflow:"hidden",background:"#17111c"}}>{fit === "contain" && <img src={localPreview} alt="" aria-hidden="true" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",filter:"blur(8px) brightness(0.65)",transform:"scale(1.08)"}} />}<img src={localPreview} alt="Imaginea aleasă" style={{position:"relative",display:"block",width:"100%",height:fit === "original" ? "auto" : "100%",objectFit:fit === "cover" ? "cover" : "contain"}} /></div></div>}
      <p className="reach-workspace-wide">Folosește numai imagini pentru care ai drepturile necesare. Imaginea originală este păstrată. Alege încadrarea înainte de export.</p>
      <div className="reach-workspace-wide reach-workspace-actions"><button type="button" disabled={busy||brief.trim().length<2||!id} onClick={()=>void save()}>Salvează draftul</button><button type="button" className="reach-secondary" onClick={()=>void navigator.clipboard.writeText(caption).then(()=>setMessage("Caption copiat.")).catch(()=>setMessage("Copierea nu este disponibilă."))} disabled={!caption.trim()}>Copiază caption</button><button type="button" className="reach-secondary" onClick={fresh} disabled={busy}>Draft nou</button></div>
    </div>
    <p role="status">{message}</p>
    {hasImage && <div className="reach-draft-card"><h3>Previzualizare</h3><img src={`/api/reach/post-ready/image/?id=${encodeURIComponent(id)}&v=${version}&mode=${fit}&format=${encodeURIComponent(format)}`} alt="Previzualizarea imaginii postării" style={{maxWidth:"280px",width:"100%",height:"auto"}} /><p style={{whiteSpace:"pre-wrap"}}>{caption}</p><a href={`/api/reach/post-ready/image/?id=${encodeURIComponent(id)}&download=1&mode=${fit}&format=${encodeURIComponent(format)}`} download="cibero-postare.png">Descarcă imaginea</a>{!saved && <p>Salvează modificările pentru a le păstra în draft.</p>}</div>}
    {id && <GraphicEditor key={id} postId={id} postSaved={saved} hasImage={hasImage} version={version} onDirtyChange={setGraphicDirty} />}
    <h3>Drafturi salvate</h3>{posts.length===0?<p>Nu există încă drafturi pentru prima postare.</p>:posts.map(post=><article className="reach-draft-card" key={post.id}><strong>{post.brief}</strong><p>{post.caption.slice(0,160)}</p><button type="button" className="reach-secondary" disabled={busy} onClick={()=>open(post)}>Deschide draftul</button></article>)}
  </section>;
}
