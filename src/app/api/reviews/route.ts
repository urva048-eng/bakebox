import { NextResponse } from "next/server";
import { reviewSchema } from "@/lib/validations";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Connect Supabase in .env.local to submit product reviews." },
      { status: 503 }
    );
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to submit a review." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review." },
        { status: 400 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();

    const { data: priorPurchase } = await supabase
      .from("order_items")
      .select("id, orders!inner(user_id)")
      .eq("product_id", parsed.data.productId)
      .eq("orders.user_id", user.id)
      .limit(1)
      .maybeSingle();

    const { error } = await supabase.from("reviews").insert({
      product_id: parsed.data.productId,
      user_id: user.id,
      author_name: profile?.full_name || user.email?.split("@")[0] || "BakeBox Customer",
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      is_verified_purchase: Boolean(priorPurchase),
      is_sample_review: false,
      status: "pending",
    });

    if (error) {
      return NextResponse.json(
        { error: "Could not save review. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Review submitted! It will appear publicly once approved by our team.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
