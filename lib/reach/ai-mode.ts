export function getAiMode(liveEnabled: string | undefined, financialBackend: string | undefined): "simulated" | "live" | "blocked" {
  if (liveEnabled !== "true") return "simulated";
  return financialBackend === "enabled" ? "live" : "blocked";
}
