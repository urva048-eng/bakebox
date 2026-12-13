import { NextResponse } from "next/server";
import { z } from "zod";
import { isSafepayConfigured, isServiceRoleConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/server";

const schema = z.object({
  orderNumber: z.string().min(4),
  tracker: z.string().min(4),
});

export async function POST(request: Request) {
  if (!isSafepayConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Online payment verification is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification parameters." }, { status: 400 });
    }

    const baseUrl =
      process.env.SAFEPAY_ENV === "production"
        ? "https://api.getsafepay.com"
        : "https://sandbox.api.getsafepay.com";

    const verifyRes = await fetch(
      `${baseUrl}/reporter/api/v1/payments/${encodeURIComponent(parsed.data.tracker)}`,
      {
        headers: {
          "X-SFPY-MERCHANT-SECRET": process.env.SAFEPAY_SECRET_KEY!,
        },
      }
    );

    if (!verifyRes.ok) {
      return NextResponse.json(
        { error: "Unable to verify payment with Safepay." },
        { status: 502 }
      );
    }

    const verifyJson = await verifyRes.json();
    const state = verifyJson?.data?.state;
    const verified = state === "TRACKER_ENDED";

    const admin = createAdminSupabaseClient();
    if (admin && verified) {
      const { data: orderRow } = await admin
        .from("orders")
        .select("id")
        .eq("order_number", parsed.data.orderNumber)
        .maybeSingle();

      if (orderRow) {
        await admin
          .from("orders")
          .update({ payment_status: "paid" })
          .eq("id", orderRow.id);

        await admin
          .from("payments")
          .update({
            status: "paid",
            verified_at: new Date().toISOString(),
            notes: "Verified via Safepay server API.",
          })
          .eq("order_id", orderRow.id);
      }
    }

    return NextResponse.json({ verified, state });
  } catch {
    return NextResponse.json({ error: "Verification error." }, { status: 500 });
  }
}
