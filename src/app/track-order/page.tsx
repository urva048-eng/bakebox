"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, ChefHat, Package, Search, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_SEQUENCE,
  PAYMENT_STATUS_LABELS,
  formatPKR,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { OrderItem, OrderStatus, OrderStatusEvent, PaymentStatus } from "@/types/database";

interface TrackedOrder {
  order_number: string;
  customer_name: string;
  delivery_city: string;
  delivery_date: string;
  delivery_time_slot: string;
  subtotal_pkr: number;
  discount_pkr: number;
  delivery_fee_pkr: number;
  total_pkr: number;
  payment_method: string;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  status_history: OrderStatusEvent[];
  items: OrderItem[];
  created_at: string;
}

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") || "");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, contact }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Order not found.");
        setOrder(null);
      } else {
        setOrder(data.order);
      }
    } catch {
      toast.error("Unable to check order status right now.");
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order
    ? ORDER_STATUS_SEQUENCE.indexOf(order.order_status)
    : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center max-w-2xl mx-auto">
        <Badge variant="gold">Live Patisserie Tracker</Badge>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold text-[#3B2318]">
          Track Your BakeBox Order
        </h1>
        <p className="mt-2 text-sm text-[#6E5141]">
          Enter your unique Order ID along with the email address or phone number used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="mt-8 grid grid-cols-1 gap-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:grid-cols-12 items-end shadow-xs"
      >
        <div className="sm:col-span-5">
          <Label>Order ID</Label>
          <Input
            required
            className="mt-1.5"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. BB-261213-A1B2C"
          />
        </div>
        <div className="sm:col-span-5">
          <Label>Verified Email or Phone</Label>
          <Input
            required
            className="mt-1.5"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@example.com or 03001234567"
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={loading} className="w-full h-11">
            <Search className="h-4 w-4" />
            {loading ? "..." : "Track"}
          </Button>
        </div>
      </form>

      {order && (
        <div className="mt-8 rounded-[2rem] border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-8 space-y-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DDD0] pb-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#7A5C4D]">
                Order {order.order_number}
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#3B2318]">
                {ORDER_STATUS_LABELS[order.order_status]}
              </h2>
              <p className="mt-1 text-xs text-[#6E5141]">
                Scheduled for {order.delivery_date} ({order.delivery_time_slot}) ·{" "}
                {order.delivery_city}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge
                variant={
                  order.order_status === "cancelled"
                    ? "danger"
                    : order.order_status === "delivered"
                      ? "success"
                      : "gold"
                }
              >
                {ORDER_STATUS_LABELS[order.order_status]}
              </Badge>
              <Badge variant="outline">
                Payment: {PAYMENT_STATUS_LABELS[order.payment_status]}
              </Badge>
            </div>
          </div>

          {order.order_status === "cancelled" ? (
            <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <XCircle className="h-5 w-5 shrink-0" />
              <span>This order has been cancelled. Contact BakeBox concierge if you need assistance.</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {ORDER_STATUS_SEQUENCE.map((statusKey, idx) => {
                const completed = idx <= currentIdx;
                const Icon =
                  idx === 2
                    ? ChefHat
                    : idx === 4
                      ? Truck
                      : idx === 3
                        ? Package
                        : Check;
                return (
                  <div
                    key={statusKey}
                    className={`rounded-2xl border p-3.5 text-center transition-all ${
                      completed
                        ? "border-[#3B2318] bg-[#3B2318] text-[#FFFDF9]"
                        : "border-[#E8DDD0] bg-[#FAF5EE] text-[#8A6D5C]"
                    }`}
                  >
                    <div
                      className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${
                        completed ? "bg-[#C59B5F] text-[#2D1A12]" : "bg-[#E8DDD0]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="mt-2 text-xs font-semibold leading-snug">
                      {ORDER_STATUS_LABELS[statusKey]}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-3 border-t border-[#E8DDD0] pt-5">
            <h3 className="font-display text-xl font-semibold text-[#3B2318]">
              Order Details
            </h3>
            {order.items?.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-sm"
              >
                <span>
                  {item.quantity} × {item.title} ({item.selected_size})
                </span>
                <span className="font-semibold">{formatPKR(item.line_total_pkr)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-[#E8DDD0] pt-3 font-bold text-[#3B2318]">
              <span>Total</span>
              <span>{formatPKR(order.total_pkr)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Loading tracker...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
