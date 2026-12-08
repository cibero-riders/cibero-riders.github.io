"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { reachNavigation } from "@/lib/reach/navigation";
import { ReachThemeSwitch } from "@/components/reach/reach-theme-switch";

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
      <div className="reach-sidebar-preferences"><button type="button" className="reach-guided-toggle" role="switch" aria-checked={guided} onClick={toggleGuided}>Mod ghidat <span aria-hidden="true">{guided ? "Pornit" : "Oprit"}</span></button><ReachThemeSwitch /></div>
      <div className="reach-sidebar-footer"><span>Administrator</span><strong>{displayName}</strong></div>
    </aside>
    <main className="reach-main">{children}</main>
  </div>;
}
