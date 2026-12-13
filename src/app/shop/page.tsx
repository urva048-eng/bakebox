import { Suspense } from "react";
import { getCategories, getProducts } from "@/lib/supabase/queries";
import { ShopClient } from "@/components/shop/ShopClient";
import { Skeleton } from "@/components/ui/skeleton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop Bakery & Cakes",
  description:
    "Browse handcrafted birthday cakes, wedding tiers, Belgian chocolate cakes, cupcakes, brownies, cookies, pastries, and cheesecakes in Pakistan.",
};

export default async function ShopPage() {
  const [{ categories }, { products, isPreviewMode }] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-96 w-full" />
          ))}
        </div>
      }
    >
      <ShopClient
        categories={categories}
        products={products}
        isPreviewMode={isPreviewMode}
      />
    </Suspense>
  );
}
