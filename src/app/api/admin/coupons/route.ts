import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";

export async function POST(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  const code = String(body.code || "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "Coupon code required." }, { status: 400 });

  const { data, error } = await admin
    .from("coupons")
    .insert({
      code,
      description: body.description || "",
      discount_type: body.discount_type === "fixed" ? "fixed" : "percentage",
      discount_value: Number(body.discount_value),
      min_order_pkr: Number(body.min_order_pkr || 0),
      max_discount_pkr: body.max_discount_pkr ? Number(body.max_discount_pkr) : null,
      usage_limit: body.usage_limit ? Number(body.usage_limit) : null,
      is_active: true,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ coupon: data });
}

export async function PATCH(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "Coupon ID required." }, { status: 400 });

  const { data, error } = await admin
    .from("coupons")
    .update({ is_active: Boolean(body.is_active) })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ coupon: data });
}
