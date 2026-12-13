import Link from "next/link";
import { Heart } from "lucide-react";
import { getCurrentSession } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Wishlist",
};

export default async function WishlistPage() {
  const session = await getCurrentSession();

  if (!session.configured || !session.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4D9D8]/60 text-[#3B2318]">
          <Heart className="h-6 w-6" />
        </div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Your Wishlist
        </h1>
        <p className="text-sm text-[#6E5141]">
          {session.configured
            ? "Sign in to save your favorite BakeBox cakes and desserts."
            : "Connect Supabase in .env.local to sync wishlists to customer accounts."}
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link href="/shop">Explore Menu</Link>
          </Button>
          {session.configured && (
            <Button variant="outline" asChild>
              <Link href="/login?next=/wishlist">Sign In</Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("wishlist")
        .select("product:products(*, category:categories(*), inventory(*))")
        .eq("user_id", session.user.id)
    : { data: [] };

  const products = (data ?? [])
    .map((row: { product: unknown }) => {
      const p = row.product as Product | null;
      if (!p) return null;
      return {
        ...p,
        inventory: Array.isArray(p.inventory) ? p.inventory[0] ?? null : p.inventory,
      };
    })
    .filter(Boolean) as Product[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#E8DDD0] pb-6">
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Saved Wishlist
        </h1>
        <p className="mt-1 text-sm text-[#6E5141]">
          Your favorite cakes, brownies, and keepsake boxes ready whenever a celebration arrives.
        </p>
      </div>

      {products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DFD2C3] bg-[#FFFDF9] p-12 text-center space-y-4">
          <p className="font-display text-2xl text-[#3B2318]">
            Your wishlist is currently empty
          </p>
          <Button asChild>
            <Link href="/shop">Discover Creations</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
