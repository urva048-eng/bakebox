import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const { data } = await admin
    .from("inventory")
    .select("*, product:products(title, slug)")
    .order("stock_quantity", { ascending: true });

  return <AdminInventoryClient initialRows={data ?? []} />;
}
