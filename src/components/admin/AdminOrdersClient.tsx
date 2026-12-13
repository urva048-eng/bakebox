"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  formatPKR,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Order, OrderStatus } from "@/types/database";

const ALL_STATUSES: OrderStatus[] = [
  "order_placed",
  "order_confirmed",
  "baking_in_progress",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export function AdminOrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filterStatus, setFilterStatus] = useState("all");

  const updateOrderStatus = async (orderId: string, orderStatus: OrderStatus) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, orderStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not update status.");
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o))
      );
      toast.success(`Order updated to ${ORDER_STATUS_LABELS[orderStatus]}`);
    }
  };

  const visibleOrders =
    filterStatus === "all"
      ? orders
      : orders.filter((o) => o.order_status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
            Orders Management
          </h1>
          <p className="text-sm text-[#6E5141]">
            Advance baking and delivery stages with live customer tracking updates.
          </p>
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-10 rounded-full border border-[#DFD2C3] bg-[#FFFDF9] px-4 text-xs font-semibold"
        >
          <option value="all">All Statuses ({orders.length})</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DFD2C3] bg-[#FFFDF9] p-12 text-center text-sm text-[#7A5C4D]">
          No orders match this status filter.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F0E6DA] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#3B2318]">
                      {order.order_number}
                    </span>
                    <Badge variant="outline">
                      {order.payment_method.toUpperCase()} · {PAYMENT_STATUS_LABELS[order.payment_status]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#3B2318]">
                    {order.customer_name} · {order.customer_phone}
                  </p>
                  <p className="text-xs text-[#6E5141]">
                    {order.delivery_address}, {order.delivery_city} · Delivery:{" "}
                    {order.delivery_date} ({order.delivery_time_slot})
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="text-lg font-bold text-[#3B2318]">
                    {formatPKR(order.total_pkr)}
                  </span>
                  <select
                    value={order.order_status}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value as OrderStatus)
                    }
                    className="h-9 rounded-full border border-[#3B2318]/25 bg-[#FAF5EE] px-3 text-xs font-semibold text-[#3B2318]"
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {ORDER_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {order.items && order.items.length > 0 && (
                <div className="space-y-1 text-xs text-[#5C3D2E]">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.quantity} × {item.title} ({item.selected_size})
                      </span>
                      <span className="font-semibold">
                        {formatPKR(item.line_total_pkr)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
