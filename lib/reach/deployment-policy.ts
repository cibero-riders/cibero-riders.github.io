/** Live requests are permitted only on the canonical Vercel Preview branch. */
export function isCanonicalReachDeployment(env: Record<string, string | undefined>): boolean {
  return env.VERCEL === "1" && env.VERCEL_ENV === "preview" && env.VERCEL_GIT_COMMIT_REF === "feature/cibero-reach";
}

