import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";

export async function PATCH(request: Request) {
  const { error: authError, admin, userId } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  const { paymentId, orderId, status, notes } = body;

  if (!paymentId || !orderId || !["paid", "failed", "refunded", "pending_verification"].includes(status)) {
    return NextResponse.json({ error: "Invalid payment update." }, { status: 400 });
  }

  const { data: payment, error } = await admin
    .from("payments")
    .update({
      status,
      verified_by: status === "paid" ? userId : null,
      verified_at: status === "paid" ? new Date().toISOString() : null,
      notes: notes ?? "",
    })
    .eq("id", paymentId)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin
    .from("orders")
    .update({ payment_status: status })
    .eq("id", orderId);

  return NextResponse.json({ payment });
}
