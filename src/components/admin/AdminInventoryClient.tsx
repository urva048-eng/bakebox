"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface InventoryRow {
  id: string;
  product_id: string;
  sku: string | null;
  stock_quantity: number;
  low_stock_threshold: number;
  is_available: boolean;
  product?: { title: string; slug: string };
}

export function AdminInventoryClient({
  initialRows,
}: {
  initialRows: InventoryRow[];
}) {
  const [rows, setRows] = useState(initialRows);

  const saveRow = async (
    id: string,
    stock_quantity: number,
    low_stock_threshold: number,
    is_available: boolean
  ) => {
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        stock_quantity,
        low_stock_threshold,
        is_available,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to update stock.");
    } else {
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...data.inventory } : r))
      );
      toast.success("Inventory updated.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Inventory &amp; Stock Levels
        </h1>
        <p className="text-sm text-[#6E5141]">
          Adjust daily bake capacity, stock thresholds, and immediate availability.
        </p>
      </div>

      <div className="space-y-3">
        {rows.map((row) => (
          <InventoryItemRow key={row.id} row={row} onSave={saveRow} />
        ))}
      </div>
    </div>
  );
}

function InventoryItemRow({
  row,
  onSave,
}: {
  row: InventoryRow;
  onSave: (
    id: string,
    stock_quantity: number,
    low_stock_threshold: number,
    is_available: boolean
  ) => Promise<void>;
}) {
  const [qty, setQty] = useState(row.stock_quantity);
  const [threshold, setThreshold] = useState(row.low_stock_threshold);
  const [available, setAvailable] = useState(row.is_available);

  const lowStock = qty <= threshold;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5">
      <div className="min-w-[220px]">
        <div className="flex items-center gap-2">
          <p className="font-display text-xl font-semibold text-[#3B2318]">
            {row.product?.title || row.product_id}
          </p>
          {qty === 0 ? (
            <Badge variant="danger">Out of Stock</Badge>
          ) : lowStock ? (
            <Badge variant="warning">Low Stock</Badge>
          ) : (
            <Badge variant="success">In Stock</Badge>
          )}
        </div>
        <p className="text-xs text-[#7A5C4D]">SKU: {row.sku || "—"}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-28">
          <label className="text-[11px] text-[#7A5C4D]">Stock Qty</label>
          <Input
            type="number"
            min={0}
            className="h-9"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
          />
        </div>
        <div className="w-28">
          <label className="text-[11px] text-[#7A5C4D]">Alert At</label>
          <Input
            type="number"
            min={0}
            className="h-9"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
          />
        </div>
        <label className="flex items-center gap-2 text-xs font-medium pt-4">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
          />
          Available
        </label>
        <Button
          size="sm"
          className="mt-4"
          onClick={() => onSave(row.id, qty, threshold, available)}
        >
          Update
        </Button>
      </div>
    </div>
  );
}
