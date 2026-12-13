import { redirect } from "next/navigation";
import type { Profile } from "@/types/database";
import { createServerSupabaseClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";

export async function getCurrentSession() {
  if (!isSupabaseConfigured()) {
    return { user: null, profile: null, configured: false };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { user: null, profile: null, configured: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, configured: true };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user,
    profile: (profile as Profile | null) ?? null,
    configured: true,
  };
}

export async function requireCustomerSession(redirectPath = "/login") {
  const session = await getCurrentSession();
  if (!session.user) {
    redirect(`${redirectPath}?next=${encodeURIComponent(redirectPath)}`);
  }
  return session;
}

export async function requireAdminSession() {
  const session = await getCurrentSession();
  if (!session.user) {
    redirect("/login?next=/admin");
  }
  if (!session.profile || session.profile.role !== "admin") {
    redirect("/account?error=admin_required");
  }
  return session;
}
