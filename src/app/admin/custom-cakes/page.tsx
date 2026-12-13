import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { AdminCustomCakesClient } from "@/components/admin/AdminCustomCakesClient";
import type { CustomCakeRequest } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCustomCakesPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const { data } = await admin
    .from("custom_cake_requests")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <AdminCustomCakesClient
      initialRequests={(data ?? []) as CustomCakeRequest[]}
    />
  );
}
