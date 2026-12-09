export type ReachStatusTone = "success" | "danger" | "warning" | "paused" | "active" | "scheduled" | "neutral";
export type ReachStatusContext = "default" | "community" | "campaign" | "content" | "distribution" | "lead" | "autopilot" | "nexus" | "media";

type ReachStatusDefinition = {
  label: string;
  icon: string;
  tone: ReachStatusTone;
  contextLabels?: Partial<Record<ReachStatusContext, string>>;
};

export const reachStatusDictionary: Record<string, ReachStatusDefinition> = {
  discovered: { label: "Descoperit", icon: "◌", tone: "neutral", contextLabels: { community: "Descoperită" } },
  pending_review: { label: "În verificare", icon: "◔", tone: "warning" },
  pending_approval: { label: "În așteptarea aprobării", icon: "◔", tone: "warning" },
  approved: { label: "Aprobat", icon: "✓", tone: "success", contextLabels: { community: "Aprobată", campaign: "Aprobată" } },
  rejected: { label: "Respins", icon: "×", tone: "danger", contextLabels: { community: "Respinsă", campaign: "Respinsă" } },
  paused: { label: "Pauză", icon: "Ⅱ", tone: "paused" },
  archived: { label: "Arhivat", icon: "□", tone: "neutral", contextLabels: { community: "Arhivată", campaign: "Arhivată" } },
  draft: { label: "Ciornă", icon: "✎", tone: "neutral" },
  scheduled: { label: "Programat", icon: "◷", tone: "scheduled", contextLabels: { campaign: "Programată" } },
  active: { label: "Activ", icon: "●", tone: "active", contextLabels: { campaign: "Activă" } },
  published: { label: "Publicat", icon: "↗", tone: "success" },
  completed: { label: "Finalizat", icon: "✓", tone: "success", contextLabels: { campaign: "Finalizată", media: "Finalizată" } },
  failed: { label: "Eroare", icon: "!", tone: "danger" },
  cancelled: { label: "Anulat", icon: "−", tone: "danger", contextLabels: { campaign: "Anulată" } },
  processing: { label: "În procesare", icon: "◔", tone: "active" },
  partial: { label: "Parțial", icon: "◔", tone: "warning", contextLabels: { media: "Parțială" } },
  blocked: { label: "Blocat", icon: "⊘", tone: "danger" },
  queued: { label: "În coadă", icon: "⋯", tone: "active" },
  pending: { label: "În așteptare", icon: "◔", tone: "warning" },
  review: { label: "În verificare", icon: "◔", tone: "warning" },
  paid: { label: "Plătit", icon: "✓", tone: "success" },
  exception: { label: "Excepție", icon: "!", tone: "danger" },
  ready: { label: "Pregătit", icon: "✓", tone: "success" },
  not_ready: { label: "Nepregătit", icon: "−", tone: "neutral" },
  issued: { label: "Emis", icon: "✓", tone: "success" },
  onboarding: { label: "În onboarding", icon: "◔", tone: "warning" },
  offboarded: { label: "Dezactivat", icon: "□", tone: "neutral" },
};

const fallbackStatus: ReachStatusDefinition = { label: "Necunoscut", icon: "?", tone: "neutral" };

export function getReachStatus(status: string, context: ReachStatusContext = "default") {
  const definition = reachStatusDictionary[status] ?? fallbackStatus;
  return { ...definition, label: definition.contextLabels?.[context] ?? definition.label };
}

export function reachStatusLabel(status: string, context: ReachStatusContext = "default") {
  return getReachStatus(status, context).label;
}
