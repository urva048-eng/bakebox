import { NextResponse } from "next/server";
import { trackOrderSchema } from "@/lib/validations";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ip = getClientIdentifier(request);
  const limit = checkRateLimit(`track:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many tracking lookups. Please wait a minute." },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Connect Supabase in .env.local to track live orders from the database.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = trackOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Provide Order ID and email/phone." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const orderNum = parsed.data.orderNumber.toUpperCase();
    const contactInput = parsed.data.contact.trim().toLowerCase();
    const normalizedPhone = contactInput.replace(/[^0-9]/g, "");

    const { data: order, error } = await admin
      .from("orders")
      .select("*, items:order_items(*)")
      .ilike("order_number", orderNum)
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json(
        { error: "No order matched that Order ID and contact information." },
        { status: 404 }
      );
    }

    const emailMatch = order.customer_email.toLowerCase() === contactInput;
    const dbPhoneDigits = String(order.customer_phone).replace(/[^0-9]/g, "");
    const phoneMatch =
      normalizedPhone.length >= 7 && dbPhoneDigits.endsWith(normalizedPhone.slice(-9));

    if (!emailMatch && !phoneMatch) {
      return NextResponse.json(
        { error: "No order matched that Order ID and contact information." },
        { status: 404 }
      );
    }

    // Return sanitized order details (do not expose sensitive internal fields)
    return NextResponse.json({
      order: {
        order_number: order.order_number,
        customer_name: order.customer_name,
        delivery_city: order.delivery_city,
        delivery_date: order.delivery_date,
        delivery_time_slot: order.delivery_time_slot,
        subtotal_pkr: order.subtotal_pkr,
        discount_pkr: order.discount_pkr,
        delivery_fee_pkr: order.delivery_fee_pkr,
        total_pkr: order.total_pkr,
        payment_method: order.payment_method,
        payment_status: order.payment_status,
        order_status: order.order_status,
        status_history: order.status_history,
        items: order.items,
        created_at: order.created_at,
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid tracking request." }, { status: 400 });
  }
}
