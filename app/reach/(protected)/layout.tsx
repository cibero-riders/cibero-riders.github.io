import type { ReactNode } from "react";
import { ReachShell } from "@/components/reach/reach-shell";
import { requireReachAdmin } from "@/lib/reach/access";

export const dynamic = "force-dynamic";

export default async function ProtectedReachLayout({ children }: { children: ReactNode }) {
  const { displayName } = await requireReachAdmin();
  return <ReachShell displayName={displayName}>{children}</ReachShell>;
}
