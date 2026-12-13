import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { AdminCouponsClient } from "@/components/admin/AdminCouponsClient";
import type { Coupon } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const { data } = await admin
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  return <AdminCouponsClient initialCoupons={(data ?? []) as Coupon[]} />;
}
