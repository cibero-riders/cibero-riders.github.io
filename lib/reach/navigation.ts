import type { ReachSection } from "./types";

export const reachNavigation: Array<{ section: ReachSection; href: string; label: string; icon: string }> = [
  { section: "dashboard", href: "/reach", label: "Dashboard", icon: "◈" },
  { section: "radar", href: "/reach/radar", label: "Community Radar", icon: "⌁" },
  { section: "campaigns", href: "/reach/campaigns", label: "Campanii", icon: "◎" },
  { section: "content", href: "/reach/content", label: "Bibliotecă conținut", icon: "▣" },
  { section: "distribution", href: "/reach/distribution", label: "Coadă distribuire", icon: "↗" },
  { section: "leads", href: "/reach/leads", label: "Lead tracking", icon: "⌘" },
  { section: "analytics", href: "/reach/analytics", label: "Analytics", icon: "◌" },
  { section: "intelligence", href: "/reach/intelligence", label: "AI Workspace", icon: "✦" },
  { section: "settings", href: "/reach/settings", label: "Setări", icon: "⚙" },
];
