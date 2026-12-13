import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { AdminPaymentsClient } from "@/components/admin/AdminPaymentsClient";
import type { PaymentRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const { data } = await admin
    .from("payments")
    .select("*, order:orders(order_number, customer_name, customer_email, order_status)")
    .order("created_at", { ascending: false });

  return <AdminPaymentsClient initialPayments={(data ?? []) as PaymentRecord[]} />;
}
