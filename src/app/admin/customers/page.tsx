import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { formatPKR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Order, Profile } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const [profilesRes, ordersRes] = await Promise.all([
    admin.from("profiles").select("*").order("created_at", { ascending: false }),
    admin.from("orders").select("user_id, total_pkr, order_status"),
  ]);

  const profiles = (profilesRes.data ?? []) as Profile[];
  const orders = (ordersRes.data ?? []) as Pick<Order, "user_id" | "total_pkr" | "order_status">[];

  const spendMap = new Map<string, { count: number; total: number }>();
  for (const o of orders) {
    if (!o.user_id || o.order_status === "cancelled") continue;
    const prev = spendMap.get(o.user_id) ?? { count: 0, total: 0 };
    spendMap.set(o.user_id, {
      count: prev.count + 1,
      total: prev.total + Number(o.total_pkr),
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Customers Directory
        </h1>
        <p className="text-sm text-[#6E5141]">
          Registered customer accounts, roles, order counts, and lifetime spend.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E8DDD0] bg-[#FAF5EE] text-xs uppercase tracking-wider text-[#7A5C4D]">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Orders</th>
                <th className="px-5 py-3.5">Lifetime Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E6DA]">
              {profiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#7A5C4D]">
                    No registered users yet.
                  </td>
                </tr>
              ) : (
                profiles.map((p) => {
                  const stats = spendMap.get(p.id) ?? { count: 0, total: 0 };
                  return (
                    <tr key={p.id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#3B2318]">
                          {p.full_name || "Unnamed User"}
                        </p>
                        <p className="text-xs text-[#7A5C4D]">{p.email}</p>
                      </td>
                      <td className="px-5 py-4 text-xs">{p.phone || "—"}</td>
                      <td className="px-5 py-4">
                        <Badge variant={p.role === "admin" ? "gold" : "outline"}>
                          {p.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 font-medium">{stats.count}</td>
                      <td className="px-5 py-4 font-bold text-[#3B2318]">
                        {formatPKR(stats.total)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
