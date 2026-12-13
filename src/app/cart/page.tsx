"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { calculateCartTotals } from "@/lib/pricing";
import { SAMPLE_STORE_SETTINGS } from "@/lib/sample-data";
import { formatPKR } from "@/lib/utils";
import { useCart } from "@/components/providers/CartProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Coupon } from "@/types/database";

export default function CartPage() {
  const { items, hydrated, updateQuantity, removeItem } = useCart();
  const [city, setCity] = useState("Lahore");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const totals = useMemo(
    () =>
      calculateCartTotals({
        items,
        coupon: appliedCoupon,
        city,
        deliveryCities: SAMPLE_STORE_SETTINGS.delivery_cities,
        freeDeliveryThresholdPkr: SAMPLE_STORE_SETTINGS.free_delivery_threshold_pkr,
      }),
    [items, appliedCoupon, city]
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotalPkr: totals.subtotalPkr,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid coupon code.");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon(data.coupon);
        toast.success(`Coupon ${data.coupon.code} applied!`);
      }
    } catch {
      toast.error("Could not validate coupon.");
    } finally {
      setValidatingCoupon(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#7A5C4D]">
        Loading your BakeBox cart...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-[2rem] border border-[#E8DDD0] bg-[#FFFDF9] p-12 space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F4D9D8]/60 text-[#3B2318]">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
            Your BakeBox Cart is Empty
          </h1>
          <p className="text-sm text-[#6E5141]">
            Explore our freshly baked celebration cakes, brownies, and custom gift boxes.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button size="lg" asChild>
              <Link href="/shop">Explore Menu</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/gift-box">Build a Gift Box</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const checkoutHref = appliedCoupon
    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}&city=${encodeURIComponent(city)}`
    : `/checkout?city=${encodeURIComponent(city)}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
        Your Shopping Cart
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F5EDE2]">
                  <Image
                    src={item.image_url || "/images/hero-cake.jpg"}
                    alt={item.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#3B2318]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#7A5C4D] mt-0.5">
                    Selection: <strong className="text-[#3B2318]">{item.selected_size}</strong>
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#8A6531]">
                    {formatPKR(item.unit_price_pkr)} each
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex h-10 items-center rounded-full border border-[#DFD2C3] bg-[#FAF5EE] px-1.5">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#FFFDF9] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#FFFDF9] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="min-w-[95px] text-right font-bold text-[#3B2318]">
                  {formatPKR(item.unit_price_pkr * item.quantity)}
                </p>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="rounded-full p-2 text-[#8A6D5C] hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-5 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              Order Summary
            </h2>

            {/* Delivery City Estimate */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A5C4D] mb-1.5">
                Estimate Delivery City
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
              >
                {SAMPLE_STORE_SETTINGS.delivery_cities
                  .filter((c) => c.active)
                  .map((c) => (
                    <option key={c.city} value={c.city}>
                      {c.city} ({formatPKR(c.fee_pkr)})
                    </option>
                  ))}
              </select>
            </div>

            {/* Coupon Code */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A6531]" />
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (e.g. BAKE10)"
                  className="pl-9"
                />
              </div>
              <Button type="submit" variant="outline" disabled={validatingCoupon}>
                Apply
              </Button>
            </form>

            <div className="space-y-2.5 border-t border-[#E8DDD0] pt-4 text-sm">
              <div className="flex justify-between text-[#5C3D2E]">
                <span>Subtotal</span>
                <span>{formatPKR(totals.subtotalPkr)}</span>
              </div>
              {totals.discountPkr > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatPKR(totals.discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5C3D2E]">
                <span>Delivery ({city})</span>
                <span>
                  {totals.deliveryFeePkr === 0
                    ? "Complimentary"
                    : formatPKR(totals.deliveryFeePkr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E8DDD0] pt-3 text-lg font-bold text-[#3B2318]">
                <span>Grand Total</span>
                <span>{formatPKR(totals.totalPkr)}</span>
              </div>
            </div>

            <Button size="lg" className="w-full" asChild>
              <Link href={checkoutHref}>
                Proceed to Checkout
                <ArrowRight className="h-4 w-4 text-[#E7C792]" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
