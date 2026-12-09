/** Write-capable media simulation is restricted to the isolated local CI stack. */
export function isReachMediaLocalSimulation(env: Record<string, string | undefined>) {
  try {
    const url = new URL(env.NEXT_PUBLIC_SUPABASE_URL || "https://invalid.invalid");
    return env.REACH_MEDIA_SIMULATED_ENABLED === "true" && env.CI === "true" && env.NODE_ENV !== "production" && url.origin === "http://127.0.0.1:54321" && url.pathname === "/" && !url.search && !url.hash && !url.username && !url.password;
  } catch { return false; }
}
