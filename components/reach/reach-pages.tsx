"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { ReachCampaign, ReachCommunity, ReachSection } from "@/lib/reach/types";
import { CommunityRadar } from "./community-radar";
import { StatusBadge } from "./status-badge";

const titles: Record<ReachSection, [string, string]> = {
  dashboard: ["Dashboard", "O privire reală asupra activității Reach."],
  radar: ["Community Radar", "Descoperă, evaluează și aprobă comunități potrivite."],
  campaigns: ["Campaign Manager", "Planifică mesaje și fluxuri de aprobare fără publicare automată."],
  content: ["Content Library", "Materiale private, etichetate și gata de reutilizare."],
  distribution: ["Distribution Queue", "Distribuție asistată, numai după aprobarea internă."],
  leads: ["Lead Tracking", "Atribuire UTM pregătită pentru integrarea cu CIBERO Manager."],
  analytics: ["Analytics", "Măsurare bazată pe evenimente, fără statistici inventate."],
  intelligence: ["AI Workspace", "Asistență editorială controlată, cu aprobare umană obligatorie."],
  settings: ["Setări", "Preferințe operaționale și pregătirea integrărilor oficiale."],
};

function EmptyState({ children }: { children: ReactNode }) { return <div className="reach-empty">{children}</div>; }

export function ReachPage({ section }: { section: ReachSection }) {
  const [communities, setCommunities] = useState<ReachCommunity[]>([]);
  const [campaigns, setCampaigns] = useState<ReachCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [title, subtitle] = titles[section];

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(""); const db = createClient();
      const needsCommunities = ["dashboard", "radar"].includes(section);
      const needsCampaigns = ["dashboard", "campaigns", "distribution"].includes(section);
      const [communityResult, campaignResult] = await Promise.all([
        needsCommunities ? db.from("reach_communities").select("id,name,url,platform,city_region,language,category,relevance_score,promotion_permission,distribution_method,status,last_distributed_at").order("created_at", { ascending: false }) : Promise.resolve({ data: [], error: null }),
        needsCampaigns ? db.from("reach_campaigns").select("id,title,objective,target_audience,status,publish_at,created_at").order("created_at", { ascending: false }) : Promise.resolve({ data: [], error: null }),
      ]);
      if (!active) return;
      if (communityResult.error || campaignResult.error) setError("Datele Reach nu sunt disponibile încă. Aplică migrarea și verifică drepturile de administrator.");
      setCommunities((communityResult.data || []) as ReachCommunity[]); setCampaigns((campaignResult.data || []) as ReachCampaign[]); setLoading(false);
    } load(); return () => { active = false; };
  }, [section, refresh]);

  async function addCommunity(formData: FormData) {
    const db = createClient();
    const { error: insertError } = await db.from("reach_communities").insert({
      name: String(formData.get("name") || ""), url: String(formData.get("url") || ""), platform: String(formData.get("platform") || "other"),
      status: "discovered", distribution_method: "manual", relevance_score: Number(formData.get("score") || 0),
    });
    if (insertError) return setNotice("Nu s-a salvat comunitatea. Verifică migrarea și drepturile.");
    setCreating(false); setNotice("Comunitatea a fost adăugată ca «descoperită». "); setRefresh((value) => value + 1);
  }

  return <>
    <header className="reach-page-header"><div><p className="reach-eyebrow">CIBERO REACH · ETAPA 1</p><h1>{title}</h1><p className="reach-guidance">{subtitle}</p></div><button className="reach-secondary" onClick={() => setRefresh((value) => value + 1)}>Actualizează</button></header>
    {notice && <p className="reach-notice" role="status">{notice}</p>}
    {error && <p className="reach-alert" role="alert">{error}</p>}
    {section === "dashboard" && <Dashboard communities={communities} campaigns={campaigns} loading={loading} />}
    {section === "radar" && <CommunityRadar />}
    {section === "campaigns" && <CampaignTable campaigns={campaigns} loading={loading} />}
    {section === "distribution" && <EmptyState>Nu există distribuiri în coadă. <span className="reach-guidance">Reach nu publică automat; pentru comunitățile aprobate, următoarea etapă va oferi doar pași asistați și API-uri oficiale.</span></EmptyState>}
    {section === "content" && <EmptyState>Biblioteca este goală. <span className="reach-guidance">După aplicarea migrării, materialele media pot fi încărcate exclusiv în bucket-ul privat <code>reach-media</code>.</span></EmptyState>}
    {section === "leads" && <EmptyState>Nu există evenimente atribuite. <span className="reach-guidance">Integrarea recomandată cu CIBERO Manager este un endpoint server-to-server semnat, care trimite numai ID-ul campaniei, canalul, comunitatea și UTM-urile.</span></EmptyState>}
    {section === "analytics" && <EmptyState>Nu există suficiente evenimente pentru analiză. <span className="reach-guidance">Afișarea începe numai după ce tracking-ul securizat este conectat.</span></EmptyState>}
    {section === "intelligence" && <><section className="reach-kpis"><article><span>AI</span><strong>Dezactivat</strong><small>Se activează explicit din runtime, nu din browser.</small></article><article><span>Buget</span><strong>Controlat</strong><small>Nicio cerere nu pornește automat.</small></article><article><span>Publicare</span><strong>Manuală</strong><small>AI nu aprobă și nu publică mesaje.</small></article></section><section className="reach-grid"><EmptyState><strong>Generate Campaign</strong><br />Creează un brief, variante pentru platforme și un calendar editorial; toate rămân draft până la aprobarea umană.</EmptyState><EmptyState><strong>Brand Knowledge</strong><br />Contextul aprobat este păstrat separat și nu include beneficii, comisioane sau cifre neaprobate.</EmptyState></section></>}
    {section === "settings" && <EmptyState>Integrările Telegram, Meta, TikTok, YouTube, OpenAI și căutare rămân dezactivate până la configurarea separată a credențialelor server-side și a aprobărilor de platformă.</EmptyState>}
  </>;
}

function Dashboard({ communities, campaigns, loading }: { communities: ReachCommunity[]; campaigns: ReachCampaign[]; loading: boolean }) { return <><section className="reach-kpis"><article><span>Comunități aprobate</span><strong>{loading ? "—" : communities.filter((item) => item.status === "approved").length}</strong></article><article><span>Campanii active</span><strong>{loading ? "—" : campaigns.filter((item) => item.status === "active").length}</strong></article><article><span>De aprobat</span><strong>{loading ? "—" : communities.filter((item) => item.status === "pending_review").length + campaigns.filter((item) => item.status === "pending_approval").length}</strong></article></section><section className="reach-grid reach-guidance"><EmptyState>Începe cu <Link href="/reach/radar">Community Radar</Link>, apoi pregătește campanii pentru aprobare.</EmptyState><EmptyState>Nu sunt afișate valori estimate sau statistici fictive.</EmptyState></section></> }
function CommunityTable({ communities, loading }: { communities: ReachCommunity[]; loading: boolean }) { if (loading) return <EmptyState>Se încarcă comunitățile…</EmptyState>; if (!communities.length) return <EmptyState>Nu există comunități încă.</EmptyState>; return <div className="reach-table-wrap"><table><thead><tr><th>Comunitate</th><th>Platformă</th><th>Scor</th><th>Distribuire</th><th>Status</th></tr></thead><tbody>{communities.map((item) => <tr key={item.id}><td><a href={item.url} target="_blank" rel="noreferrer">{item.name}</a><small>{item.city_region || "Regiune nespecificată"}</small></td><td>{item.platform}</td><td>{item.relevance_score}/100</td><td>{item.distribution_method === "official_api" ? "API oficial" : item.distribution_method === "manual" ? "Manual" : "Indisponibil"}</td><td><StatusBadge status={item.status} context="community" /></td></tr>)}</tbody></table></div>; }
function CampaignTable({ campaigns, loading }: { campaigns: ReachCampaign[]; loading: boolean }) { if (loading) return <EmptyState>Se încarcă campaniile…</EmptyState>; if (!campaigns.length) return <EmptyState>Nu există campanii încă. <span className="reach-guidance">Funcția de creare se activează după definirea fluxului editorial în etapa următoare.</span></EmptyState>; return <div className="reach-table-wrap"><table><thead><tr><th>Campanie</th><th>Obiectiv</th><th>Publicare</th><th>Status</th></tr></thead><tbody>{campaigns.map((item) => <tr key={item.id}><td>{item.title}<small>{item.target_audience || "Public nespecificat"}</small></td><td>{item.objective || "—"}</td><td>{item.publish_at ? new Date(item.publish_at).toLocaleDateString("ro-RO") : "Neplanificată"}</td><td><StatusBadge status={item.status} context="campaign" /></td></tr>)}</tbody></table></div>; }
