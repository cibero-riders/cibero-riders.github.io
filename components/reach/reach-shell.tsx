"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { reachNavigation } from "@/lib/reach/navigation";
import { ReachThemeSwitch } from "@/components/reach/reach-theme-switch";

export function ReachShell({ children, displayName }: { children: ReactNode; displayName: string }) {
  const pathname = usePathname();
  return <div className="reach-shell">
    <aside className="reach-sidebar" aria-label="Navigație CibeRO Reach">
      <Link href="/reach" className="reach-brand"><span>CibeRO</span><b>Reach</b></Link>
      <p className="reach-tagline">Tu dezvolți afacerea. Noi îți oferim infrastructura.</p>
      <nav>{reachNavigation.map((item) => {
        const active = item.href === "/reach" ? pathname === item.href : pathname.startsWith(item.href);
        return <Link key={item.section} href={item.href} className={active ? "active" : ""}><i>{item.icon}</i>{item.label}</Link>;
      })}</nav>
      <div className="reach-sidebar-footer"><ReachThemeSwitch /><span>Administrator</span><strong>{displayName}</strong></div>
    </aside>
    <main className="reach-main">{children}</main>
  </div>;
}
