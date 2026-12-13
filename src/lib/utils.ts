import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { OrderStatus, PaymentStatus } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPKR(amount: number | string | null | undefined): string {
  const numeric = typeof amount === "string" ? Number(amount) : Number(amount ?? 0);
  if (!Number.isFinite(numeric)) return "PKR 0";
  return `PKR ${Math.round(numeric).toLocaleString("en-PK")}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function generateOrderNumber(): string {
  const now = new Date();
  const datePart = `${now.getFullYear().toString().slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `BB-${datePart}-${randomPart}`;
}

export function generateCustomCakeNumber(): string {
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CC-${randomPart}`;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  order_placed: "Order Placed",
  order_confirmed: "Order Confirmed",
  baking_in_progress: "Baking in Progress",
  ready_for_delivery: "Ready for Delivery",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  "order_placed",
  "order_confirmed",
  "baking_in_progress",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  cod_pending: "Cash on Delivery",
  pending_verification: "Pending Verification",
  paid: "Paid & Verified",
  failed: "Failed",
  refunded: "Refunded",
};

export const DELIVERY_TIME_SLOTS = [
  "10:00 AM - 01:00 PM",
  "01:00 PM - 04:00 PM",
  "04:00 PM - 07:00 PM",
  "07:00 PM - 10:00 PM",
];
