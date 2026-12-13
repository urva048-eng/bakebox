"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Heart, ShoppingBag, Star } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { Badge } from "@/components/ui/badge";
import { cn, formatPKR } from "@/lib/utils";
import type { Product } from "@/types/database";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, wishlistIds, toggleWishlist } = useCart();
  const isWishlisted = wishlistIds.includes(product.id);

  const defaultSize = product.available_sizes?.[0] ?? {
    label: "Standard",
    price_pkr: product.base_price_pkr,
  };
  const stockQty = product.inventory?.stock_quantity ?? 10;
  const isAvailable =
    (product.inventory?.is_available ?? true) && stockQty > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable) return;
    addItem({
      product_id: product.id,
      slug: product.slug,
      item_type: "product",
      title: product.title,
      image_url: product.images[0] || "/images/hero-cake.jpg",
      selected_size: defaultSize.label,
      unit_price_pkr: Number(defaultSize.price_pkr),
      quantity: 1,
      max_stock: stockQty,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id, product.title);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] shadow-[0_8px_28px_rgba(59,35,24,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(59,35,24,0.09)]">
      <Link href={`/shop/${product.slug}`} className="relative aspect-square overflow-hidden bg-[#F5EDE2]">
        <Image
          src={product.images[0] || "/images/hero-cake.jpg"}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.is_bestseller && <Badge variant="default">Bestseller</Badge>}
          {product.is_special_offer && <Badge variant="blush">Special Offer</Badge>}
          {!product.is_bestseller && product.is_new_arrival && (
            <Badge variant="gold">New Arrival</Badge>
          )}
          {!isAvailable && <Badge variant="danger">Sold Out</Badge>}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF9]/90 backdrop-blur-sm border border-[#E8DDD0] transition-all hover:scale-105 cursor-pointer",
            isWishlisted ? "text-rose-600" : "text-[#3B2318]"
          )}
        >
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#8A6D5C]">
          <span className="uppercase tracking-wider font-medium">
            {product.category?.name ?? "Patisserie"}
          </span>
          <span className="inline-flex items-center gap-1 text-[#3B2318] font-medium">
            <Star className="h-3.5 w-3.5 fill-[#C59B5F] text-[#C59B5F]" />
            {Number(product.average_rating || 4.8).toFixed(1)}
          </span>
        </div>

        <Link href={`/shop/${product.slug}`} className="mt-1.5">
          <h3 className="font-display text-xl font-semibold text-[#3B2318] leading-snug line-clamp-2 group-hover:text-[#8A6531] transition-colors">
            {product.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-xs text-[#6E5141] line-clamp-2 leading-relaxed">
          {product.short_description}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F0E6DA]">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-[#3B2318]">
                {formatPKR(defaultSize.price_pkr)}
              </span>
              {product.compare_at_price_pkr && (
                <span className="text-xs text-[#9C8272] line-through">
                  {formatPKR(product.compare_at_price_pkr)}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#8A6D5C]">
              <Clock className="h-3 w-3" /> {product.preparation_hours}h prep · {defaultSize.label}
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!isAvailable}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#3B2318] px-4 text-xs font-semibold text-[#FFFDF9] hover:bg-[#523223] transition-colors disabled:opacity-40 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#E7C792]" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
