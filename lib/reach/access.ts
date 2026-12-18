import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireReachAdmin() {
  const access = await getReachAdmin();
  if (!access) redirect("/reach/login");
  if (access.kind === "forbidden") redirect("/reach/login?error=unauthorized");
  return access;
}

export async function getReachAdmin() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("display_name, role, is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError || membership?.role !== "admin" || !membership.is_active) {
    return { kind: "forbidden" as const };
  }

  return { kind: "admin" as const, supabase, user, displayName: membership.display_name || user.email || "Administrator" };
}
