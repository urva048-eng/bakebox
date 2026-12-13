import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  formatPKR,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Order } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Orders",
};

export default async function MyOrdersPage() {
  const session = await getCurrentSession();

  if (!session.configured || !session.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          My Orders
        </h1>
        <p className="text-sm text-[#6E5141]">
          {session.configured
            ? "Sign in to view your BakeBox order history."
            : "Connect Supabase in .env.local to view live customer orders."}
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link href="/track-order">Track by Order ID</Link>
          </Button>
          {session.configured && (
            <Button variant="outline" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("orders")
        .select("*, items:order_items(*)")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  const orders = (data ?? []) as Order[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex items-center justify-between border-b border-[#E8DDD0] pb-6">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
            My Orders
          </h1>
          <p className="text-sm text-[#6E5141]">
            Complete record of your BakeBox orders and delivery statuses.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/account">Back to Account</Link>
        </Button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DFD2C3] bg-[#FFFDF9] p-12 text-center space-y-4">
          <p className="font-display text-2xl text-[#3B2318]">No orders yet</p>
          <Button asChild>
            <Link href="/shop">Start Ordering</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E6DA] pb-4">
                <div>
                  <p className="font-mono text-sm font-bold text-[#3B2318]">
                    {order.order_number}
                  </p>
                  <p className="text-xs text-[#7A5C4D]">
                    Delivery: {order.delivery_date} ({order.delivery_time_slot}) · {order.delivery_city}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="gold">{ORDER_STATUS_LABELS[order.order_status]}</Badge>
                  <Badge variant="outline">
                    {PAYMENT_STATUS_LABELS[order.payment_status]}
                  </Badge>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.quantity} × {item.title} ({item.selected_size})
                    </span>
                    <span className="font-semibold">{formatPKR(item.line_total_pkr)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-[#F0E6DA] pt-3">
                <span className="font-bold text-[#3B2318]">
                  Total: {formatPKR(order.total_pkr)}
                </span>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/track-order?order=${order.order_number}`}>
                    Track Order
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
