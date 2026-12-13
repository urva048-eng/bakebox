import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { SAMPLE_STORE_SETTINGS } from "@/lib/sample-data";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import type { StoreSettings } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const { data } = await admin
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return (
    <AdminSettingsClient
      initialSettings={(data as StoreSettings | null) ?? SAMPLE_STORE_SETTINGS}
    />
  );
}
