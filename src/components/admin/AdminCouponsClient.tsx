"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { formatPKR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Coupon } from "@/types/database";

export function AdminCouponsClient({
  initialCoupons,
}: {
  initialCoupons: Coupon[];
}) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrderPkr, setMinOrderPkr] = useState(3000);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          description,
          discount_type: discountType,
          discount_value: discountValue,
          min_order_pkr: minOrderPkr,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create coupon.");
      } else {
        setCoupons((prev) => [data.coupon, ...prev]);
        setCode("");
        setDescription("");
        toast.success("Coupon created.");
      }
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (coupon: Coupon) => {
    const res = await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: coupon.id, is_active: !coupon.is_active }),
    });
    const data = await res.json();
    if (res.ok) {
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? data.coupon : c))
      );
      toast.success(`Coupon ${coupon.code} updated.`);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Promo Coupons
        </h1>
        <p className="text-sm text-[#6E5141]">
          Create percentage or fixed PKR promo codes and deactivate campaigns anytime.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:grid-cols-12 items-end"
      >
        <div className="sm:col-span-2">
          <Label>Code</Label>
          <Input
            required
            className="mt-1.5 uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="EID15"
          />
        </div>
        <div className="sm:col-span-3">
          <Label>Description</Label>
          <Input
            className="mt-1.5"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="15% Eid celebration offer"
          />
        </div>
        <div className="sm:col-span-2">
          <Label>Type</Label>
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as "percentage" | "fixed")}
            className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (PKR)</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <Label>Value</Label>
          <Input
            type="number"
            required
            className="mt-1.5"
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
          />
        </div>
        <div className="sm:col-span-2">
          <Label>Min Order (PKR)</Label>
          <Input
            type="number"
            className="mt-1.5"
            value={minOrderPkr}
            onChange={(e) => setMinOrderPkr(Number(e.target.value))}
          />
        </div>
        <div className="sm:col-span-1">
          <Button type="submit" disabled={creating} className="w-full h-11">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5 gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold text-[#3B2318]">
                  {c.code}
                </span>
                <Badge variant={c.is_active ? "success" : "outline"}>
                  {c.is_active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-[#6E5141]">{c.description}</p>
              <p className="mt-1 text-xs font-medium text-[#8A6531]">
                {c.discount_type === "percentage"
                  ? `${c.discount_value}% off`
                  : `${formatPKR(c.discount_value)} off`}{" "}
                · Min {formatPKR(c.min_order_pkr)} · Used {c.used_count} times
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => toggleActive(c)}>
              {c.is_active ? "Deactivate" : "Activate"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
