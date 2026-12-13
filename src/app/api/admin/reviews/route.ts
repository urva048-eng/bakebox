import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";

export async function PATCH(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  const { id, status } = body;
  if (!id || !["approved", "rejected", "pending"].includes(status)) {
    return NextResponse.json({ error: "Invalid review moderation." }, { status: 400 });
  }

  const { data, error } = await admin
    .from("reviews")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ review: data });
}
