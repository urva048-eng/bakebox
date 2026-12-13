import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";
import type { Category, Product } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const [productsRes, categoriesRes] = await Promise.all([
    admin
      .from("products")
      .select("*, category:categories(*), inventory(*)")
      .order("created_at", { ascending: false }),
    admin.from("categories").select("*").order("display_order", { ascending: true }),
  ]);

  const products = (productsRes.data ?? []).map((p) => ({
    ...p,
    inventory: Array.isArray(p.inventory) ? p.inventory[0] ?? null : p.inventory,
  })) as Product[];

  return (
    <AdminProductsClient
      initialProducts={products}
      categories={(categoriesRes.data ?? []) as Category[]}
    />
  );
}
