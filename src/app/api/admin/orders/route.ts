import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";
import { ORDER_STATUS_LABELS } from "@/lib/utils";
import type { OrderStatus } from "@/types/database";

export async function PATCH(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  const { orderId, orderStatus, note } = body as {
    orderId: string;
    orderStatus: OrderStatus;
    note?: string;
  };

  if (!orderId || !ORDER_STATUS_LABELS[orderStatus]) {
    return NextResponse.json({ error: "Invalid order status update." }, { status: 400 });
  }

  const { data: existing } = await admin
    .from("orders")
    .select("status_history")
    .eq("id", orderId)
    .maybeSingle();

  const history = Array.isArray(existing?.status_history)
    ? existing.status_history
    : [];

  const nextHistory = [
    ...history,
    {
      status: orderStatus,
      timestamp: new Date().toISOString(),
      note: note || `Status updated to ${ORDER_STATUS_LABELS[orderStatus]}`,
    },
  ];

  const { data, error } = await admin
    .from("orders")
    .update({
      order_status: orderStatus,
      status_history: nextHistory,
    })
    .eq("id", orderId)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ order: data });
}
