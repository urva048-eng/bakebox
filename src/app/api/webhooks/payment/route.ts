import crypto from "crypto";
import { NextResponse } from "next/server";
import { isSafepayConfigured, isServiceRoleConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSafepayConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Payment webhook is not configured." },
      { status: 503 }
    );
  }

  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-sfpy-signature") || "";
    const webhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET!;

    const expectedSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const sigBuffer = Buffer.from(signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSig, "utf8");

    if (
      sigBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const tracker = payload?.data?.tracker || payload?.tracker;
    const state = payload?.data?.state || payload?.type;

    if (!tracker) {
      return NextResponse.json({ error: "Missing tracker reference." }, { status: 400 });
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const isPaid = state === "TRACKER_ENDED" || state === "payment.succeeded";

    const { data: paymentRow } = await admin
      .from("payments")
      .select("id, order_id")
      .eq("provider_reference", tracker)
      .maybeSingle();

    if (paymentRow) {
      await admin
        .from("payments")
        .update({
          status: isPaid ? "paid" : "failed",
          verified_at: isPaid ? new Date().toISOString() : null,
          notes: `Webhook event: ${String(state)}`,
        })
        .eq("id", paymentRow.id);

      await admin
        .from("orders")
        .update({
          payment_status: isPaid ? "paid" : "failed",
        })
        .eq("id", paymentRow.order_id);
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }
}
