"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { Gift, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import {
  GIFT_BOX_SIZES,
  GIFT_BOX_TREATS,
  calculateGiftBoxPrice,
} from "@/lib/pricing";
import { formatPKR } from "@/lib/utils";
import { useCart } from "@/components/providers/CartProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function GiftBoxPage() {
  const { addItem } = useCart();
  const [boxSizeId, setBoxSizeId] = useState<string>(GIFT_BOX_SIZES[1].id);
  const [treatCounts, setTreatCounts] = useState<Record<string, number>>({
    "macaron-rose": 3,
    "brownie-fudge": 3,
    "cookie-chunk": 3,
  });
  const [hasRibbonCard, setHasRibbonCard] = useState(true);
  const [giftMessage, setGiftMessage] = useState("");

  const activeBox =
    GIFT_BOX_SIZES.find((b) => b.id === boxSizeId) ?? GIFT_BOX_SIZES[0];

  const pricing = useMemo(
    () =>
      calculateGiftBoxPrice({
        boxSizeId,
        treatCounts,
        hasRibbonCard,
      }),
    [boxSizeId, treatCounts, hasRibbonCard]
  );

  const adjustTreat = (treatId: string, delta: number) => {
    setTreatCounts((prev) => {
      const current = prev[treatId] ?? 0;
      const next = current + delta;
      if (next < 0) return prev;
      if (delta > 0 && pricing.totalCount >= activeBox.maxItems) {
        toast.info(`This box holds up to ${activeBox.maxItems} treats. Upgrade size or swap a treat.`);
        return prev;
      }
      return { ...prev, [treatId]: next };
    });
  };

  const handleBoxSwitch = (nextId: string) => {
    const nextBox = GIFT_BOX_SIZES.find((b) => b.id === nextId);
    if (!nextBox) return;
    setBoxSizeId(nextId);
    if (pricing.totalCount > nextBox.maxItems) {
      setTreatCounts({});
      toast.info(`Switched to ${nextBox.label}. Please select up to ${nextBox.maxItems} treats.`);
    }
  };

  const handleAddGiftBox = () => {
    if (pricing.totalCount === 0) {
      toast.error("Add at least one treat to your gift box.");
      return;
    }

    const selectedSummary = Object.entries(treatCounts)
      .filter(([, count]) => count > 0)
      .map(([id, count]) => {
        const treat = GIFT_BOX_TREATS.find((t) => t.id === id);
        return `${count}x ${treat?.name ?? id}`;
      })
      .join(", ");

    addItem({
      id: `giftbox::${boxSizeId}::${Date.now()}`,
      product_id: null,
      item_type: "gift_box",
      title: `BakeBox Custom Gift Box (${activeBox.label})`,
      image_url: "/images/gift-box-luxury.jpg",
      selected_size: `${pricing.totalCount} Treats`,
      unit_price_pkr: pricing.totalPkr,
      quantity: 1,
      max_stock: 20,
      metadata: {
        boxSizeId,
        treatCounts,
        hasRibbonCard,
        giftMessage,
        selectedSummary,
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E8DDD0] pb-8">
        <Badge variant="gold">
          <Gift className="h-3.5 w-3.5" />
          Curated Gifting Atelier
        </Badge>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold text-[#3B2318]">
          Gift Box Builder
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#6E5141]">
          Assemble an ivory keepsake box filled with macarons, brownies, cookies, cupcakes, and tartlets, tied in satin gold ribbon.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          {/* Step 1: Choose Box Size */}
          <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              1. Select Keepsake Box Size
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {GIFT_BOX_SIZES.map((box) => (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => handleBoxSwitch(box.id)}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    boxSizeId === box.id
                      ? "border-[#3B2318] bg-[#3B2318] text-[#FFFDF9]"
                      : "border-[#E2D6C8] bg-[#FAF5EE] text-[#3B2318] hover:border-[#C59B5F]"
                  }`}
                >
                  <p className="text-sm font-semibold">{box.label}</p>
                  <p
                    className={`mt-1 text-xs ${
                      boxSizeId === box.id ? "text-[#E7C792]" : "text-[#7A5C4D]"
                    }`}
                  >
                    Packaging: {formatPKR(box.packagingFeePkr)}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Pick Treats */}
          <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
                2. Choose Your Assortment
              </h2>
              <Badge variant={pricing.totalCount === activeBox.maxItems ? "success" : "blush"}>
                {pricing.totalCount} / {activeBox.maxItems} filled
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {GIFT_BOX_TREATS.map((treat) => {
                const count = treatCounts[treat.id] ?? 0;
                return (
                  <div
                    key={treat.id}
                    className="flex items-center justify-between rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-4"
                  >
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8A6531]">
                        {treat.category}
                      </span>
                      <p className="text-sm font-semibold text-[#3B2318]">{treat.name}</p>
                      <p className="text-xs text-[#6E5141]">{formatPKR(treat.pricePkr)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustTreat(treat.id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD2C3] bg-[#FFFDF9] hover:bg-[#F4D9D8] cursor-pointer"
                        aria-label={`Remove ${treat.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{count}</span>
                      <button
                        type="button"
                        onClick={() => adjustTreat(treat.id, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD2C3] bg-[#FFFDF9] hover:bg-[#F4D9D8] cursor-pointer"
                        aria-label={`Add ${treat.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 3: Personalized Note */}
          <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
                  3. Wax-Sealed Gift Card &amp; Message
                </h2>
                <p className="text-xs text-[#7A5C4D]">
                  Include a gold-foil embossed card (+PKR 250)
                </p>
              </div>
              <input
                type="checkbox"
                checked={hasRibbonCard}
                onChange={(e) => setHasRibbonCard(e.target.checked)}
                className="h-5 w-5 accent-[#3B2318]"
              />
            </div>

            {hasRibbonCard && (
              <Textarea
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Write a heartfelt note for your recipient..."
              />
            )}
          </div>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-5 shadow-sm">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="/images/gift-box-luxury.jpg"
                alt="Custom BakeBox Gift Box"
                fill
                className="object-cover"
              />
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold text-[#3B2318]">
                Your Hamper Summary
              </h3>
              <p className="text-xs text-[#7A5C4D] mt-1">{activeBox.label}</p>
            </div>

            <div className="space-y-2 border-t border-[#E8DDD0] pt-4 text-sm">
              <div className="flex justify-between text-[#5C3D2E]">
                <span>Selected Treats ({pricing.totalCount})</span>
                <span>{formatPKR(pricing.treatsTotalPkr)}</span>
              </div>
              <div className="flex justify-between text-[#5C3D2E]">
                <span>Keepsake Box &amp; Ribbon</span>
                <span>{formatPKR(pricing.packagingFeePkr)}</span>
              </div>
              {pricing.cardFeePkr > 0 && (
                <div className="flex justify-between text-[#5C3D2E]">
                  <span>Embossed Gift Card</span>
                  <span>{formatPKR(pricing.cardFeePkr)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E8DDD0] pt-3 text-lg font-bold text-[#3B2318]">
                <span>Box Total</span>
                <span>{formatPKR(pricing.totalPkr)}</span>
              </div>
            </div>

            <Button size="lg" onClick={handleAddGiftBox} className="w-full">
              <ShoppingBag className="h-4 w-4 text-[#E7C792]" />
              Add Gift Box to Cart
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
