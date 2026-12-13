"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types/database";

export function ShopClient({
  categories,
  products,
  isPreviewMode,
}: {
  categories: Category[];
  products: Product[];
  isPreviewMode: boolean;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";
  const initialSort = searchParams.get("sort") || "featured";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState(initialSort);
  const [maxPrice, setMaxPrice] = useState<number>(40000);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.short_description.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category?.name.toLowerCase().includes(q) ||
          p.occasions.some((o) => o.toLowerCase().includes(q))
      );
    }

    list = list.filter((p) => Number(p.base_price_pkr) <= maxPrice);

    switch (sortBy) {
      case "price_asc":
        list.sort((a, b) => Number(a.base_price_pkr) - Number(b.base_price_pkr));
        break;
      case "price_desc":
        list.sort((a, b) => Number(b.base_price_pkr) - Number(a.base_price_pkr));
        break;
      case "rating":
        list.sort((a, b) => Number(b.average_rating) - Number(a.average_rating));
        break;
      case "bestsellers":
        list.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller));
        break;
      default:
        list.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
    }

    return list;
  }, [products, selectedCategory, searchQuery, sortBy, maxPrice]);

  const handleReset = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortBy("featured");
    setMaxPrice(40000);
    router.replace("/shop");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#E8DDD0] pb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6531]">
            Artisan Menu
          </p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl font-semibold text-[#3B2318]">
            The BakeBox Collection
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#6E5141]">
            Explore signature celebration cakes, Belgian brownies, brioche donuts, and giftable patisserie boxes crafted fresh in Pakistan.
          </p>
        </div>
        {isPreviewMode && (
          <span className="rounded-full border border-[#E8DDD0] bg-[#FFFDF9] px-4 py-1.5 text-xs text-[#7A5C4D]">
            Sample Catalogue Data Mode
          </span>
        )}
      </div>

      {/* Category Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
            selectedCategory === "all"
              ? "bg-[#3B2318] text-[#FFFDF9]"
              : "border border-[#E8DDD0] bg-[#FFFDF9] text-[#5C3D2E] hover:border-[#C59B5F]"
          )}
        >
          All Creations ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
              selectedCategory === cat.slug
                ? "bg-[#3B2318] text-[#FFFDF9]"
                : "border border-[#E8DDD0] bg-[#FFFDF9] text-[#5C3D2E] hover:border-[#C59B5F]"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search, Price & Sort Controls */}
      <div className="mt-6 grid grid-cols-1 gap-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-4 md:grid-cols-12 items-center">
        <div className="relative md:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A6D5C]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cakes, flavors, occasions..."
            className="h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] pl-10 pr-8 text-sm text-[#3B2318] placeholder:text-[#9A7F70] focus:outline-none focus:ring-2 focus:ring-[#C59B5F]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A6D5C] hover:text-[#3B2318]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="md:col-span-4 flex items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-[#8A6531] shrink-0" />
          <div className="flex-1">
            <div className="flex justify-between text-xs text-[#6E5141] mb-1">
              <span>Max Price</span>
              <span className="font-semibold text-[#3B2318]">
                PKR {maxPrice.toLocaleString("en-PK")}
              </span>
            </div>
            <input
              type="range"
              min={1500}
              max={40000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#3B2318]"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#C59B5F]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="bestsellers">Sort: Best Sellers</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-sm text-[#7A5C4D]">
        <p>
          Showing <strong className="text-[#3B2318]">{filteredProducts.length}</strong>{" "}
          {filteredProducts.length === 1 ? "creation" : "creations"}
        </p>
        {(selectedCategory !== "all" || searchQuery || maxPrice < 40000) && (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-[#8A6531] hover:underline cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Grid or Empty State */}
      {filteredProducts.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-[#DFD2C3] bg-[#FFFDF9] p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#3B2318]">
            No matching desserts found
          </p>
          <p className="mt-2 text-sm text-[#7A5C4D]">
            Try broadening your price ceiling or explore our Custom Cake Designer for a bespoke creation.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={handleReset}>Reset Filters</Button>
            <Button variant="outline" asChild>
              <a href="/custom-cake">Design Custom Cake</a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
