"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { calculateCartTotals } from "@/lib/pricing";
import { DELIVERY_TIME_SLOTS, formatPKR } from "@/lib/utils";
import { useCart } from "@/components/providers/CartProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Coupon, PaymentMethod, StoreSettings } from "@/types/database";

export function CheckoutClient({
  settings,
  safepayEnabled,
  supabaseReady,
}: {
  settings: StoreSettings;
  safepayEnabled: boolean;
  supabaseReady: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, profile, userEmail, clearCart, hydrated } = useCart();

  const initialCity = searchParams.get("city") || "Lahore";
  const initialCoupon = searchParams.get("coupon") || "";

  const [customerName, setCustomerName] = useState(profile?.full_name || "");
  const [customerEmail, setCustomerEmail] = useState(userEmail || "");
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || "");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryCity, setDeliveryCity] = useState(initialCity);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState(DELIVERY_TIME_SLOTS[1]);
  const [orderNotes, setOrderNotes] = useState("");
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [bankReference, setBankReference] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const totals = useMemo(
    () =>
      calculateCartTotals({
        items,
        coupon: appliedCoupon,
        city: deliveryCity,
        deliveryCities: settings.delivery_cities,
        freeDeliveryThresholdPkr: Number(settings.free_delivery_threshold_pkr),
      }),
    [items, appliedCoupon, deliveryCity, settings]
  );

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim(),
          subtotalPkr: totals.subtotalPkr,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid coupon code.");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon(data.coupon);
        toast.success(`Applied ${data.coupon.code}`);
      }
    } catch {
      toast.error("Unable to verify coupon.");
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setPlacingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          deliveryCity,
          deliveryDate,
          deliveryTimeSlot,
          orderNotes,
          couponCode: appliedCoupon?.code || couponCode.trim(),
          paymentMethod,
          bankReference,
          items: items.map((i) => ({
            product_id: i.product_id,
            item_type: i.item_type,
            title: i.title,
            image_url: i.image_url,
            selected_size: i.selected_size,
            quantity: i.quantity,
            metadata: i.metadata ?? {},
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Checkout could not be completed.");
        return;
      }

      clearCart();

      if (data.gatewayCheckoutUrl) {
        window.location.href = data.gatewayCheckoutUrl;
        return;
      }

      toast.success(`Order ${data.order.order_number} placed successfully!`);
      router.push(`/order-confirmation/${data.order.order_number}`);
    } catch {
      toast.error("Network error while placing order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  const [minDate] = useState(() =>
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#7A5C4D]">
        Preparing checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Nothing to Checkout Yet
        </h1>
        <p className="text-sm text-[#6E5141]">
          Add cakes, brownies, or custom gift boxes to your cart before checking out.
        </p>
        <Button asChild>
          <Link href="/shop">Browse BakeBox Menu</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E8DDD0] pb-6">
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Secure Checkout
        </h1>
        <p className="mt-1 text-sm text-[#6E5141]">
          Verified server-side pricing, chilled delivery scheduling, and transparent payment verification.
        </p>
      </div>

      {!supabaseReady && (
        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Configuration Needed:</strong> Supabase environment variables (
          <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
          <code>SUPABASE_SERVICE_ROLE_KEY</code>) are not configured in <code>.env.local</code>.
          Live order submission requires a connected Supabase database (orders are never faked).
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          {/* Recipient & Delivery */}
          <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              1. Recipient &amp; Delivery Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Full Name</Label>
                <Input
                  required
                  className="mt-1.5"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ayesha Khan"
                />
              </div>
              <div>
                <Label>Email Address</Label>
                <Input
                  type="email"
                  required
                  className="mt-1.5"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="ayesha@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Phone / WhatsApp Number</Label>
                <Input
                  required
                  className="mt-1.5"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="03001234567"
                />
              </div>
              <div>
                <Label>Delivery City</Label>
                <select
                  value={deliveryCity}
                  onChange={(e) => setDeliveryCity(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
                >
                  {settings.delivery_cities
                    .filter((c) => c.active)
                    .map((c) => (
                      <option key={c.city} value={c.city}>
                        {c.city} ({formatPKR(c.fee_pkr)})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <Label>Complete Delivery Street Address</Label>
              <Textarea
                required
                className="mt-1.5 min-h-[80px]"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House #, Street, Sector / Phase, Landmark..."
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Delivery Date</Label>
                <Input
                  type="date"
                  required
                  min={minDate}
                  className="mt-1.5"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>
              <div>
                <Label>Delivery Time Slot</Label>
                <select
                  value={deliveryTimeSlot}
                  onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
                >
                  {DELIVERY_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label>Order / Cake Card Notes (Optional)</Label>
              <Input
                className="mt-1.5"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Gate code, birthday plaque message, or delivery instructions"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              2. Payment Method
            </h2>

            <div className="space-y-3">
              {/* COD */}
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                  paymentMethod === "cod"
                    ? "border-[#3B2318] bg-[#FAF5EE]"
                    : "border-[#E8DDD0]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 accent-[#3B2318]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-semibold text-[#3B2318]">
                    <Truck className="h-4 w-4 text-[#C59B5F]" />
                    Cash on Delivery (COD)
                  </div>
                  <p className="mt-1 text-xs text-[#6E5141]">
                    Pay in cash to our BakeBox courier upon chilled delivery. Marked as COD until collected.
                  </p>
                </div>
              </label>

              {/* Bank Transfer */}
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                  paymentMethod === "bank_transfer"
                    ? "border-[#3B2318] bg-[#FAF5EE]"
                    : "border-[#E8DDD0]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                  className="mt-1 accent-[#3B2318]"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-[#3B2318]">
                    <Building2 className="h-4 w-4 text-[#C59B5F]" />
                    Direct Bank Transfer (IBFT / Raast)
                  </div>
                  <p className="text-xs text-[#6E5141]">
                    Remains <strong>Pending Verification</strong> until our accounts team confirms receipt.
                  </p>
                  {paymentMethod === "bank_transfer" && (
                    <div className="mt-3 rounded-xl border border-[#E2D6C8] bg-[#FFFDF9] p-3.5 text-xs space-y-2">
                      <p><strong>Bank:</strong> {settings.bank_details.bank_name}</p>
                      <p><strong>Account Title:</strong> {settings.bank_details.account_title}</p>
                      <p><strong>Account #:</strong> {settings.bank_details.account_number}</p>
                      <p><strong>IBAN:</strong> {settings.bank_details.iban}</p>
                      <div className="pt-2">
                        <Label className="text-xs">Transaction / IBFT Reference (Optional)</Label>
                        <Input
                          className="mt-1 h-9 text-xs"
                          value={bankReference}
                          onChange={(e) => setBankReference(e.target.value)}
                          placeholder="e.g. IBFT-894310"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </label>

              {/* Online Payment Gateway */}
              <label
                className={`flex items-start gap-3 rounded-2xl border p-4 transition-all ${
                  !safepayEnabled
                    ? "opacity-60 cursor-not-allowed border-[#E8DDD0] bg-[#FAF5EE]/50"
                    : paymentMethod === "online_gateway"
                      ? "border-[#3B2318] bg-[#FAF5EE] cursor-pointer"
                      : "border-[#E8DDD0] cursor-pointer"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  disabled={!safepayEnabled}
                  checked={paymentMethod === "online_gateway"}
                  onChange={() => setPaymentMethod("online_gateway")}
                  className="mt-1 accent-[#3B2318]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 font-semibold text-[#3B2318]">
                    <span className="inline-flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-[#C59B5F]" />
                      Online Card / Wallet (Safepay Pakistan)
                    </span>
                    <Badge variant={safepayEnabled ? "success" : "outline"}>
                      {safepayEnabled ? "Active" : "Requires Merchant Keys"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#6E5141]">
                    {safepayEnabled
                      ? "Verified via server-side Safepay checkout and signed webhook."
                      : "Configure SAFEPAY_API_KEY, SAFEPAY_SECRET_KEY, and SAFEPAY_WEBHOOK_SECRET on the server to enable online card payments."}
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-8 space-y-5 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              Order Review
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 text-sm border-b border-[#F0E6DA] pb-3"
                >
                  <div>
                    <p className="font-medium text-[#3B2318]">
                      {item.quantity} × {item.title}
                    </p>
                    <p className="text-xs text-[#7A5C4D]">{item.selected_size}</p>
                  </div>
                  <span className="font-semibold text-[#3B2318]">
                    {formatPKR(item.unit_price_pkr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon code (e.g. BAKE10)"
              />
              <Button type="button" variant="outline" onClick={handleApplyCoupon}>
                Apply
              </Button>
            </div>

            <div className="space-y-2 border-t border-[#E8DDD0] pt-4 text-sm">
              <div className="flex justify-between text-[#5C3D2E]">
                <span>Subtotal</span>
                <span>{formatPKR(totals.subtotalPkr)}</span>
              </div>
              {totals.discountPkr > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount</span>
                  <span>-{formatPKR(totals.discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5C3D2E]">
                <span>Chilled Delivery ({deliveryCity})</span>
                <span>
                  {totals.deliveryFeePkr === 0
                    ? "Complimentary"
                    : formatPKR(totals.deliveryFeePkr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E8DDD0] pt-3 text-lg font-bold text-[#3B2318]">
                <span>Total Payable</span>
                <span>{formatPKR(totals.totalPkr)}</span>
              </div>
            </div>

            <Button type="submit" size="lg" disabled={placingOrder} className="w-full">
              <Lock className="h-4 w-4 text-[#E7C792]" />
              {placingOrder ? "Confirming Order..." : "Place Order"}
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs text-[#7A5C4D]">
              <ShieldCheck className="h-4 w-4 text-[#C59B5F]" />
              <span>Prices &amp; stock are verified securely on our server</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
