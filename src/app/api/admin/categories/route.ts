import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  const { name, description, image_url, display_order } = body;
  if (!name?.trim()) {
    return NextResponse.json({ error: "Category name is required." }, { status: 400 });
  }

  const { data, error } = await admin
    .from("categories")
    .insert({
      name: name.trim(),
      slug: slugify(body.slug || name),
      description: description || "",
      image_url: image_url || "/images/hero-cake.jpg",
      display_order: Number(display_order ?? 10),
      is_active: true,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ category: data });
}

export async function PATCH(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ error: "Category ID required." }, { status: 400 });
  }

  const { data, error } = await admin
    .from("categories")
    .update({
      name: body.name,
      description: body.description,
      image_url: body.image_url,
      is_active: Boolean(body.is_active),
    })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ category: data });
}

export async function DELETE(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required." }, { status: 400 });

  const { error } = await admin.from("categories").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: "Cannot delete category while products still reference it." },
      { status: 400 }
    );
  }
  return NextResponse.json({ deleted: true });
}
