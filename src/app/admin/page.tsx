import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type { Order, OrderItem, Review } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const [ordersRes, orderItemsRes, customersRes, reviewsRes] = await Promise.all([
    admin.from("orders").select("*").order("created_at", { ascending: false }),
    admin.from("order_items").select("*"),
    admin.from("profiles").select("id").eq("role", "customer"),
    admin
      .from("reviews")
      .select("*, product:products(title, slug)")
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
  ]);

  const orders = (ordersRes.data ?? []) as Order[];
  const items = (orderItemsRes.data ?? []) as OrderItem[];

  const activeOrders = orders.filter((o) => o.order_status !== "cancelled");
  const totalRevenuePkr = activeOrders.reduce(
    (sum, o) => sum + Number(o.total_pkr),
    0
  );
  const pendingOrders = orders.filter((o) =>
    [
      "order_placed",
      "order_confirmed",
      "baking_in_progress",
      "ready_for_delivery",
      "out_for_delivery",
    ].includes(o.order_status)
  ).length;
  const completedOrders = orders.filter((o) => o.order_status === "delivered").length;

  // Group sales by date
  const chartMap = new Map<string, { revenue: number; orders: number }>();
  for (const order of [...activeOrders].reverse()) {
    const day = order.created_at.slice(0, 10);
    const prev = chartMap.get(day) ?? { revenue: 0, orders: 0 };
    chartMap.set(day, {
      revenue: prev.revenue + Number(order.total_pkr),
      orders: prev.orders + 1,
    });
  }
  const salesChart = Array.from(chartMap.entries())
    .slice(-14)
    .map(([date, vals]) => ({
      date,
      revenue: vals.revenue,
      orders: vals.orders,
    }));

  // Aggregate best sellers
  const productMap = new Map<string, { unitsSold: number; revenuePkr: number }>();
  for (const item of items) {
    const prev = productMap.get(item.title) ?? { unitsSold: 0, revenuePkr: 0 };
    productMap.set(item.title, {
      unitsSold: prev.unitsSold + item.quantity,
      revenuePkr: prev.revenuePkr + Number(item.line_total_pkr),
    });
  }
  const bestSellers = Array.from(productMap.entries())
    .map(([title, v]) => ({ title, ...v }))
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 5);

  return (
    <AdminDashboardClient
      stats={{
        totalRevenuePkr,
        totalOrders: orders.length,
        pendingOrders,
        completedOrders,
        totalCustomers: customersRes.data?.length ?? 0,
      }}
      salesChart={salesChart}
      bestSellers={bestSellers}
      recentOrders={orders.slice(0, 6)}
      pendingReviews={(reviewsRes.data ?? []) as Review[]}
    />
  );
}
