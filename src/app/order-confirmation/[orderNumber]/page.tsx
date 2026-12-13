import Link from "next/link";
import { CheckCircle2, PackageCheck, Search } from "lucide-react";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { isServiceRoleConfigured } from "@/lib/supabase/config";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  formatPKR,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Order } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationNumberPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  let order: Order | null = null;
  if (isServiceRoleConfigured()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data } = await admin
        .from("orders")
        .select("*, items:order_items(*)")
        .eq("order_number", orderNumber)
        .maybeSingle();
      order = (data as Order | null) ?? null;
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="rounded-[2rem] border border-[#E8DDD0] bg-[#FFFDF9] p-8 sm:p-12 shadow-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <Badge variant="gold">Order Confirmation</Badge>
          <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
            Thank You for Your Order
          </h1>
          <p className="text-sm text-[#6E5141]">
            Order Reference:{" "}
            <strong className="text-[#3B2318] font-mono text-base">
              {orderNumber}
            </strong>
          </p>
        </div>

        {order ? (
          <>
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-5 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A5C4D]">
                  Order Status
                </p>
                <p className="mt-1 font-semibold text-[#3B2318]">
                  {ORDER_STATUS_LABELS[order.order_status]}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A5C4D]">
                  Payment Status ({order.payment_method.replace("_", " ").toUpperCase()})
                </p>
                <p className="mt-1 font-semibold text-[#3B2318]">
                  {PAYMENT_STATUS_LABELS[order.payment_status]}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A5C4D]">
                  Delivery Schedule
                </p>
                <p className="mt-1 font-medium text-[#3B2318]">
                  {order.delivery_date} · {order.delivery_time_slot}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A5C4D]">
                  Destination
                </p>
                <p className="mt-1 font-medium text-[#3B2318]">
                  {order.delivery_city}
                </p>
              </div>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="space-y-3 border-t border-[#E8DDD0] pt-5">
                <h2 className="font-display text-xl font-semibold text-[#3B2318]">
                  Items Ordered
                </h2>
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span>
                      {item.quantity} × {item.title} ({item.selected_size})
                    </span>
                    <span className="font-semibold">
                      {formatPKR(item.line_total_pkr)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-[#E8DDD0] pt-3 text-base font-bold text-[#3B2318]">
                  <span>Total</span>
                  <span>{formatPKR(order.total_pkr)}</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-5 text-center text-sm text-[#5C3D2E]">
            Use the Track Order page with your Order ID and verified email or phone number to view live baking &amp; delivery updates.
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <Button asChild>
            <Link href={`/track-order?order=${encodeURIComponent(orderNumber)}`}>
              <Search className="h-4 w-4" />
              Track Order Live
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/account/orders">
              <PackageCheck className="h-4 w-4" />
              My Orders
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
