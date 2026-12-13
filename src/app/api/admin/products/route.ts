import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/admin-api";
import { productAdminSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  try {
    const body = await request.json();
    const parsed = productAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data." },
        { status: 400 }
      );
    }

    const p = parsed.data;
    const { data: created, error } = await admin
      .from("products")
      .insert({
        title: p.title,
        slug: p.slug,
        category_id: p.categoryId,
        short_description: p.shortDescription,
        description: p.description,
        base_price_pkr: p.basePricePkr,
        compare_at_price_pkr: p.compareAtPricePkr || null,
        preparation_hours: p.preparationHours,
        images: p.images,
        ingredients: p.ingredients,
        allergens: p.allergens,
        occasions: p.occasions,
        available_sizes:
          p.availableSizes.length > 0
            ? p.availableSizes
            : [{ label: "Standard", price_pkr: p.basePricePkr }],
        is_featured: p.isFeatured,
        is_bestseller: p.isBestseller,
        is_new_arrival: p.isNewArrival,
        is_special_offer: p.isSpecialOffer,
        is_sample_data: false,
        is_active: p.isActive,
      })
      .select("*")
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message || "Failed to create product." },
        { status: 400 }
      );
    }

    await admin.from("inventory").insert({
      product_id: created.id,
      sku: `BB-${Date.now().toString().slice(-5)}`,
      stock_quantity: p.stockQuantity,
      low_stock_threshold: 5,
      is_available: p.stockQuantity > 0,
    });

    return NextResponse.json({ product: created });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  try {
    const body = await request.json();
    const { id, ...rest } = body;
    if (!id) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }

    const parsed = productAdminSchema.safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product update." },
        { status: 400 }
      );
    }

    const p = parsed.data;
    const { data: updated, error } = await admin
      .from("products")
      .update({
        title: p.title,
        slug: p.slug,
        category_id: p.categoryId,
        short_description: p.shortDescription,
        description: p.description,
        base_price_pkr: p.basePricePkr,
        compare_at_price_pkr: p.compareAtPricePkr || null,
        preparation_hours: p.preparationHours,
        images: p.images,
        ingredients: p.ingredients,
        allergens: p.allergens,
        occasions: p.occasions,
        available_sizes:
          p.availableSizes.length > 0
            ? p.availableSizes
            : [{ label: "Standard", price_pkr: p.basePricePkr }],
        is_featured: p.isFeatured,
        is_bestseller: p.isBestseller,
        is_new_arrival: p.isNewArrival,
        is_special_offer: p.isSpecialOffer,
        is_active: p.isActive,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await admin
      .from("inventory")
      .update({
        stock_quantity: p.stockQuantity,
        is_available: p.stockQuantity > 0,
      })
      .eq("product_id", id);

    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { error: authError, admin } = await verifyAdminApi();
  if (authError || !admin) return authError!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product ID required." }, { status: 400 });
  }

  const { error } = await admin.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
