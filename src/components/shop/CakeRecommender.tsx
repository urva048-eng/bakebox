"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { recommendCakes } from "@/lib/pricing";
import { formatPKR } from "@/lib/utils";
import { ProductCard } from "@/components/shop/ProductCard";
import type { Product } from "@/types/database";

const OCCASIONS = ["Birthday", "Anniversary", "Wedding", "Nikah", "Eid", "Gift"];
const BUDGETS = [
  { label: "Under PKR 3,000", value: 3000 },
  { label: "Up to PKR 5,500", value: 5500 },
  { label: "Up to PKR 10,000", value: 10000 },
  { label: "Luxury (PKR 30,000+)", value: 40000 },
];

export function CakeRecommender({ products }: { products: Product[] }) {
  const [occasion, setOccasion] = useState("Birthday");
  const [budget, setBudget] = useState(5500);
  const [flavorHint, setFlavorHint] = useState("");

  const recommendations = useMemo(
    () =>
      recommendCakes({
        budgetPkr: budget,
        occasion,
        flavorHint,
        products,
      }),
    [budget, occasion, flavorHint, products]
  );

  return (
    <section className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-10 shadow-[0_12px_36px_rgba(59,35,24,0.05)]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4D9D8]/70 px-3 py-1 text-xs font-semibold text-[#3B2318]">
            <Sparkles className="h-3.5 w-3.5 text-[#C59B5F]" />
            Smart Celebration Concierge
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#3B2318]">
            Find Your Ideal Dessert in Seconds
          </h2>
          <p className="mt-1.5 text-sm text-[#6E5141]">
            Tell us your occasion, budget in PKR, and flavor mood — our pairing engine curates the top three matches.
          </p>
        </div>
        <Link
          href="/custom-cake"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8A6531] hover:text-[#3B2318] transition-colors"
        >
          Want something 100% bespoke? Design a custom cake
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3 rounded-2xl bg-[#FAF5EE] p-4 border border-[#E8DDD0]">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A5C4D] mb-1.5">
            Occasion
          </label>
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#DFD2C3] bg-[#FFFDF9] px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#C59B5F]"
          >
            {OCCASIONS.map((occ) => (
              <option key={occ} value={occ}>
                {occ}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A5C4D] mb-1.5">
            Budget ({formatPKR(budget)})
          </label>
          <select
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="h-11 w-full rounded-xl border border-[#DFD2C3] bg-[#FFFDF9] px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#C59B5F]"
          >
            {BUDGETS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A5C4D] mb-1.5">
            Flavor Note (Optional)
          </label>
          <input
            type="text"
            value={flavorHint}
            onChange={(e) => setFlavorHint(e.target.value)}
            placeholder="e.g. chocolate, pistachio, rose, lotus..."
            className="h-11 w-full rounded-xl border border-[#DFD2C3] bg-[#FFFDF9] px-3.5 text-sm text-[#3B2318] placeholder:text-[#9A7F70] focus:outline-none focus:ring-2 focus:ring-[#C59B5F]"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {recommendations.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
