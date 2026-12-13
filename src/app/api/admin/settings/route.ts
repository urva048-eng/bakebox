import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";

export async function PATCH(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  const {
    business_name,
    tagline,
    support_email,
    support_phone,
    whatsapp_number,
    address,
    free_delivery_threshold_pkr,
    delivery_cities,
    bank_details,
  } = body;

  const { data, error } = await admin
    .from("store_settings")
    .update({
      business_name,
      tagline,
      support_email,
      support_phone,
      whatsapp_number,
      address,
      free_delivery_threshold_pkr: Number(free_delivery_threshold_pkr ?? 8000),
      delivery_cities,
      bank_details,
    })
    .eq("id", 1)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ settings: data });
}
