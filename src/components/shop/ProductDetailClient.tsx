"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Clock,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/CartProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ProductCard } from "@/components/shop/ProductCard";
import { cn, formatPKR } from "@/lib/utils";
import type { Product, Review } from "@/types/database";

export function ProductDetailClient({
  product,
  reviews,
  relatedProducts,
}: {
  product: Product;
  reviews: Review[];
  relatedProducts: Product[];
}) {
  const { addItem, wishlistIds, toggleWishlist, userEmail } = useCart();
  const sizes =
    product.available_sizes?.length > 0
      ? product.available_sizes
      : [{ label: "Standard", price_pkr: product.base_price_pkr }];

  const [activeImage, setActiveImage] = useState(
    product.images[0] || "/images/hero-cake.jpg"
  );
  const [selectedSize, setSelectedSize] = useState(sizes[0]);
  const [quantity, setQuantity] = useState(1);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const stockQty = product.inventory?.stock_quantity ?? 10;
  const isAvailable =
    (product.inventory?.is_available ?? true) && stockQty > 0;

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addItem({
      product_id: product.id,
      slug: product.slug,
      item_type: "product",
      title: product.title,
      image_url: product.images[0] || "/images/hero-cake.jpg",
      selected_size: selectedSize.label,
      unit_price_pkr: Number(selectedSize.price_pkr),
      quantity,
      max_stock: stockQty,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to submit review.");
      } else {
        toast.success(data.message);
        setReviewTitle("");
        setReviewComment("");
      }
    } catch {
      toast.error("Network error while submitting review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs text-[#7A5C4D]">
        <Link href="/" className="hover:text-[#3B2318]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#3B2318]">Shop</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-[#3B2318]"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#3B2318] font-medium truncate">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-[#E8DDD0] bg-[#F5EDE2] shadow-sm">
            <Image
              src={activeImage}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={cn(
                    "relative h-20 w-20 overflow-hidden rounded-2xl border-2 transition-all cursor-pointer",
                    activeImage === img
                      ? "border-[#3B2318]"
                      : "border-[#E8DDD0] opacity-70 hover:opacity-100"
                  )}
                >
                  <Image src={img} alt={product.title} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Ordering Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {product.category && <Badge variant="blush">{product.category.name}</Badge>}
            {product.is_bestseller && <Badge variant="default">Bestseller</Badge>}
            {product.is_sample_data && (
              <Badge variant="outline">Sample Catalogue Item</Badge>
            )}
          </div>

          <div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#3B2318] leading-tight">
              {product.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-[#6E5141]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#3B2318]">
                <Star className="h-4 w-4 fill-[#C59B5F] text-[#C59B5F]" />
                {Number(product.average_rating || 4.8).toFixed(1)}
                <span className="font-normal text-[#7A5C4D]">
                  ({product.review_count || reviews.length} reviews)
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#C59B5F]" />
                {product.preparation_hours}h Fresh Preparation
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                <ShieldCheck className="h-4 w-4" />
                {isAvailable ? `${stockQty} in stock` : "Currently Sold Out"}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#3B2318]">
              {formatPKR(selectedSize.price_pkr)}
            </span>
            {product.compare_at_price_pkr && (
              <span className="text-lg text-[#9C8272] line-through">
                {formatPKR(product.compare_at_price_pkr)}
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[#5C3D2E]">
            {product.description}
          </p>

          {/* Size Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A5C4D] mb-2.5">
              Select Weight / Box Size
            </label>
            <div className="flex flex-wrap gap-2.5">
              {sizes.map((size) => {
                const active = selectedSize.label === size.label;
                return (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "rounded-2xl border px-4 py-2.5 text-left transition-all cursor-pointer",
                      active
                        ? "border-[#3B2318] bg-[#3B2318] text-[#FFFDF9] shadow-sm"
                        : "border-[#E2D6C8] bg-[#FFFDF9] text-[#3B2318] hover:border-[#C59B5F]"
                    )}
                  >
                    <p className="text-xs font-semibold">{size.label}</p>
                    <p
                      className={cn(
                        "text-xs",
                        active ? "text-[#E7C792]" : "text-[#7A5C4D]"
                      )}
                    >
                      {formatPKR(size.price_pkr)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex h-12 items-center rounded-full border border-[#DFD2C3] bg-[#FFFDF9] px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#FAF5EE] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(stockQty, q + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#FAF5EE] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              onClick={handleAddToCart}
              disabled={!isAvailable}
              className="flex-1 min-w-[200px]"
            >
              <ShoppingBag className="h-4 w-4 text-[#E7C792]" />
              {isAvailable
                ? `Add to Cart · ${formatPKR(selectedSize.price_pkr * quantity)}`
                : "Sold Out"}
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={() => toggleWishlist(product.id, product.title)}
              aria-label="Toggle Wishlist"
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  isWishlisted ? "fill-rose-600 text-rose-600" : ""
                )}
              />
            </Button>
          </div>

          {/* Ingredients & Allergens */}
          <div className="grid grid-cols-1 gap-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A6531] mb-2">
                Key Ingredients
              </h3>
              <ul className="space-y-1 text-xs text-[#5C3D2E]">
                {product.ingredients.map((ing) => (
                  <li key={ing} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#C59B5F]" />
                    {ing}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A6531] mb-2">
                Allergen Information
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {product.allergens.map((all) => (
                  <span
                    key={all}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F4D9D8]/60 px-2.5 py-1 text-[11px] font-medium text-[#3B2318]"
                  >
                    <AlertTriangle className="h-3 w-3 text-[#8A6531]" />
                    {all}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 grid grid-cols-1 gap-10 border-t border-[#E8DDD0] pt-12 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-3xl font-semibold text-[#3B2318]">
            Customer Reviews
          </h2>
          {reviews.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#DFD2C3] bg-[#FFFDF9] p-8 text-center text-sm text-[#7A5C4D]">
              No reviews yet for this creation. Be the first verified guest to share your thoughts!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-[#C59B5F]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {rev.is_verified_purchase && (
                        <Badge variant="success">Verified Purchase</Badge>
                      )}
                      {rev.is_sample_review && (
                        <Badge variant="outline">Sample Review</Badge>
                      )}
                    </div>
                  </div>
                  <h4 className="mt-2 font-display text-xl font-semibold text-[#3B2318]">
                    {rev.title}
                  </h4>
                  <p className="mt-1.5 text-sm text-[#5C3D2E]">{rev.comment}</p>
                  <p className="mt-3 text-xs font-semibold text-[#8A6D5C]">
                    — {rev.author_name}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Review Form */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6">
            <h3 className="font-display text-2xl font-semibold text-[#3B2318]">
              Write a Review
            </h3>
            <p className="mt-1 text-xs text-[#7A5C4D]">
              {userEmail
                ? `Reviewing as ${userEmail}. Reviews are published after moderation.`
                : "Sign in to submit a verified customer review."}
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5C3D2E] mb-1.5">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={cn(
                          "h-6 w-6",
                          star <= rating
                            ? "fill-[#C59B5F] text-[#C59B5F]"
                            : "text-[#DFD2C3]"
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C3D2E] mb-1.5">
                  Review Headline
                </label>
                <Input
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Unforgettable birthday centerpiece"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C3D2E] mb-1.5">
                  Your Experience
                </label>
                <Textarea
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the cake tasted, presentation, and delivery experience..."
                />
              </div>

              <Button type="submit" disabled={submittingReview} className="w-full">
                {submittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Related Creations */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-[#E8DDD0] pt-12">
          <h2 className="font-display text-3xl font-semibold text-[#3B2318]">
            You May Also Adore
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
