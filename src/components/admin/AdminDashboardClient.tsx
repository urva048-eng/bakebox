"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  ShoppingBag,
  Star,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { ORDER_STATUS_LABELS, formatPKR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Order, Review } from "@/types/database";

interface ChartPoint {
  date: string;
  revenue: number;
  orders: number;
}

interface BestSellerStat {
  title: string;
  unitsSold: number;
  revenuePkr: number;
}

export function AdminDashboardClient({
  stats,
  salesChart,
  bestSellers,
  recentOrders,
  pendingReviews: initialReviews,
}: {
  stats: {
    totalRevenuePkr: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalCustomers: number;
  };
  salesChart: ChartPoint[];
  bestSellers: BestSellerStat[];
  recentOrders: Order[];
  pendingReviews: Review[];
}) {
  const [reviews, setReviews] = useState(initialReviews);

  const moderateReview = async (id: string, status: "approved" | "rejected") => {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast.success(`Review ${status}.`);
    } else {
      toast.error("Could not moderate review.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8A6531]">
            Executive Overview
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
            BakeBox Operations Dashboard
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/orders">Manage Orders</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/products">Add Product</Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          {
            label: "Total Revenue",
            value: formatPKR(stats.totalRevenuePkr),
            icon: DollarSign,
          },
          {
            label: "Total Orders",
            value: String(stats.totalOrders),
            icon: ShoppingBag,
          },
          {
            label: "Pending Orders",
            value: String(stats.pendingOrders),
            icon: Clock,
          },
          {
            label: "Completed Orders",
            value: String(stats.completedOrders),
            icon: CheckCircle2,
          },
          {
            label: "Customers",
            value: String(stats.totalCustomers),
            icon: Users,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#7A5C4D]">
                {card.label}
              </span>
              <card.icon className="h-4 w-4 text-[#C59B5F]" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-[#3B2318]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Sales Chart & Best Sellers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            Revenue &amp; Order Trend
          </h2>
          <p className="text-xs text-[#7A5C4D] mb-4">
            Live non-cancelled order revenue aggregated by date
          </p>
          <div className="h-72 w-full">
            {salesChart.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[#7A5C4D]">
                No order history recorded yet. Placed orders will chart here automatically.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesChart}>
                  <defs>
                    <linearGradient id="bakeboxGold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C59B5F" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#C59B5F" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFE6DA" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#7A5C4D" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#7A5C4D" }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3B2318"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#bakeboxGold)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            Best-Selling Products
          </h2>
          {bestSellers.length === 0 ? (
            <p className="text-sm text-[#7A5C4D]">
              Best sellers appear here once orders are placed.
            </p>
          ) : (
            <div className="space-y-3">
              {bestSellers.map((item, idx) => (
                <div
                  key={item.title}
                  className="flex items-center justify-between rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-3.5 text-sm"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-[#3B2318] truncate">
                      {idx + 1}. {item.title}
                    </p>
                    <p className="text-xs text-[#7A5C4D]">{item.unitsSold} units sold</p>
                  </div>
                  <span className="font-bold text-[#8A6531] shrink-0">
                    {formatPKR(item.revenuePkr)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity & Review Moderation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              Recent Orders Activity
            </h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-[#8A6531] hover:underline">
              All Orders
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-[#7A5C4D]">No recent orders yet.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#3B2318]">
                      {order.order_number} · {order.customer_name}
                    </p>
                    <p className="text-xs text-[#7A5C4D]">
                      {order.delivery_city} · {ORDER_STATUS_LABELS[order.order_status]}
                    </p>
                  </div>
                  <span className="font-bold">{formatPKR(order.total_pkr)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            Review Moderation Queue ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#7A5C4D]">
              All customer reviews have been moderated.
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-4 space-y-2 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#3B2318]">
                      {rev.author_name} · {rev.product?.title}
                    </span>
                    <Badge variant="gold">
                      <Star className="h-3 w-3 fill-current" /> {rev.rating}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#5C3D2E]">{rev.comment}</p>
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      onClick={() => moderateReview(rev.id, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => moderateReview(rev.id, "rejected")}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
