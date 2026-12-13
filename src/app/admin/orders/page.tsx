import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import type { Order } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const { data } = await admin
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  return <AdminOrdersClient initialOrders={(data ?? []) as Order[]} />;
}
