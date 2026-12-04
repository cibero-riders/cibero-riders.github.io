import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireReachAdmin() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/reach/login");

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("display_name, role, is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError || membership?.role !== "admin" || !membership.is_active) {
    redirect("/reach/login?error=unauthorized");
  }

  return { supabase, user, displayName: membership.display_name || user.email || "Administrator" };
}
