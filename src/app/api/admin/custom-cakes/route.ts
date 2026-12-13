import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";

export async function PATCH(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  const { id, status, quoted_price_pkr, admin_notes } = body;

  if (!id) return NextResponse.json({ error: "Request ID required." }, { status: 400 });

  const { data, error } = await admin
    .from("custom_cake_requests")
    .update({
      status,
      quoted_price_pkr:
        quoted_price_pkr !== undefined && quoted_price_pkr !== null && quoted_price_pkr !== ""
          ? Number(quoted_price_pkr)
          : null,
      admin_notes: admin_notes ?? "",
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ request: data });
}
