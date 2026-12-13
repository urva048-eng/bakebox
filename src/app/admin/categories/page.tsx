import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const { data } = await admin
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true });

  return <AdminCategoriesClient initialCategories={(data ?? []) as Category[]} />;
}
