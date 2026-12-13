import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";

export async function PATCH(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  const { id, stock_quantity, low_stock_threshold, is_available } = body;
  if (!id) return NextResponse.json({ error: "Inventory ID required." }, { status: 400 });

  const qty = Math.max(0, Number(stock_quantity ?? 0));
  const { data, error } = await admin
    .from("inventory")
    .update({
      stock_quantity: qty,
      low_stock_threshold: Math.max(0, Number(low_stock_threshold ?? 5)),
      is_available: Boolean(is_available) && qty > 0,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ inventory: data });
}
