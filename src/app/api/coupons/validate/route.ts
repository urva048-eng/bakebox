import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateCouponDiscount } from "@/lib/pricing";
import { SAMPLE_COUPONS } from "@/lib/sample-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Coupon } from "@/types/database";

const schema = z.object({
  code: z.string().trim().min(2),
  subtotalPkr: z.number().min(0),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid coupon code." }, { status: 400 });
    }

    const normalizedCode = parsed.data.code.toUpperCase();
    let coupon: Coupon | null = null;

    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from("coupons")
          .select("*")
          .ilike("code", normalizedCode)
          .maybeSingle();
        coupon = (data as Coupon | null) ?? null;
      }
    } else {
      coupon =
        SAMPLE_COUPONS.find((c) => c.code.toUpperCase() === normalizedCode) ?? null;
    }

    if (!coupon) {
      return NextResponse.json(
        { error: "Coupon code not found." },
        { status: 404 }
      );
    }

    const { discountPkr, error } = calculateCouponDiscount(
      parsed.data.subtotalPkr,
      coupon
    );

    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    return NextResponse.json({
      coupon: {
        id: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        min_order_pkr: coupon.min_order_pkr,
        max_discount_pkr: coupon.max_discount_pkr,
      },
      discountPkr,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
