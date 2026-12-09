"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { reachNavigation } from "@/lib/reach/navigation";
import { ReachThemeSwitch } from "@/components/reach/reach-theme-switch";

function PreferenceTooltip({ children, text, id }: { children: ReactNode; text: string; id: string }) {
  const [visible, setVisible] = useState(false);
  return <div className="reach-preference-tooltip" onMouseEnter={() => { if (window.matchMedia("(hover: hover)").matches) setVisible(true); }} onMouseLeave={() => setVisible(false)} onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) setVisible(true); }} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setVisible(false); }} onKeyDown={(event) => { if (event.key === "Escape") setVisible(false); }}>
    {children}<span id={id} role="tooltip" className="reach-tooltip" hidden={!visible}>{text}</span>
  </div>;
}

export function ReachShell({ children, displayName }: { children: ReactNode; displayName: string }) {
  const pathname = usePathname().replace(/\/+$/, "") || "/";
  const [guided, setGuided] = useState(false);
  useEffect(() => { try { setGuided(localStorage.getItem("cibero-reach-guided") === "true"); } catch { /* Preference remains off when storage is unavailable. */ } }, []);
  function toggleGuided() { const next = !guided; setGuided(next); try { localStorage.setItem("cibero-reach-guided", String(next)); } catch { /* Continue for this session. */ } }
  return <div className="reach-shell" data-guided={guided ? "on" : "off"}>
    <aside className="reach-sidebar" aria-label="Navigație CibeRO Reach">
      <Link href="/reach" className="reach-brand"><span>CibeRO</span><b>Reach</b></Link>
      <nav aria-label="Secțiuni Reach">{reachNavigation.map((group) => {
        const single = group.links.length === 1;
        return <div className="reach-nav-group" key={group.label}>
          {single ? <Link href={group.links[0].href} className={`reach-nav-heading ${pathname === group.links[0].href ? "active" : ""}`} aria-current={pathname === group.links[0].href ? "page" : undefined}><i aria-hidden="true">{group.icon}</i>{group.label}</Link> : <>
            <div className="reach-nav-heading"><i aria-hidden="true">{group.icon}</i>{group.label}</div>
            <div className="reach-nav-links">{group.links.map((item) => <Link key={item.href} href={item.href} className={pathname === item.href ? "active" : ""} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}</div>
          </>}
        </div>;
      })}</nav>
      <div className="reach-sidebar-bottom">
        <div className="reach-sidebar-preferences">
          <PreferenceTooltip id="reach-theme-tip" text="Selectează stilul de interfață dorit"><ReachThemeSwitch /></PreferenceTooltip>
          <PreferenceTooltip id="reach-guided-tip" text="Afișează/Ascunde informațiile adiționale"><button type="button" className="reach-guided-toggle" role="switch" aria-label="Mod ghidat" aria-describedby="reach-guided-tip" aria-checked={guided} onClick={toggleGuided}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 10.5v6M12 7.5h.01" /></svg></button></PreferenceTooltip>
        </div>
        <div className="reach-sidebar-footer"><span>Administrator</span><strong>{displayName}</strong></div>
      </div>
    </aside>
    <main className="reach-main">{children}</main>
  </div>;
}
