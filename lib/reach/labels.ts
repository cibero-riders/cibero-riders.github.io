const statusLabels: Record<string, string> = {
  discovered: "Descoperită",
  pending_review: "În verificare",
  approved: "Aprobată",
  rejected: "Respinsă",
  paused: "În pauză",
  archived: "Arhivată",
  draft: "Ciornă",
  pending_approval: "În așteptarea aprobării",
  active: "Activă",
  completed: "Finalizată",
};

export function reachStatusLabel(status: string) {
  return statusLabels[status] ?? status.replaceAll("_", " ");
}
