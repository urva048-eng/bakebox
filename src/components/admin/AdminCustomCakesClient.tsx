"use client";

import React, { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { formatPKR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CustomCakeRequest, CustomCakeStatus } from "@/types/database";

const STATUSES: CustomCakeStatus[] = [
  "submitted",
  "under_review",
  "approved",
  "deposit_paid",
  "in_production",
  "completed",
  "rejected",
];

export function AdminCustomCakesClient({
  initialRequests,
}: {
  initialRequests: CustomCakeRequest[];
}) {
  const [requests, setRequests] = useState(initialRequests);

  const updateRequest = async (
    id: string,
    status: CustomCakeStatus,
    quotedPrice: string,
    adminNotes: string
  ) => {
    const res = await fetch("/api/admin/custom-cakes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status,
        quoted_price_pkr: quotedPrice ? Number(quotedPrice) : null,
        admin_notes: adminNotes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to update request.");
    } else {
      setRequests((prev) => prev.map((r) => (r.id === id ? data.request : r)));
      toast.success("Custom cake request updated.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Custom Cake Requests
        </h1>
        <p className="text-sm text-[#6E5141]">
          Review bespoke designs, reference photos, quote final PKR pricing, and approve production.
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DFD2C3] bg-[#FFFDF9] p-12 text-center text-sm text-[#7A5C4D]">
          No custom cake requests submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <CustomCakeRow
              key={req.id}
              req={req}
              onSave={updateRequest}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CustomCakeRow({
  req,
  onSave,
}: {
  req: CustomCakeRequest;
  onSave: (
    id: string,
    status: CustomCakeStatus,
    quotedPrice: string,
    adminNotes: string
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<CustomCakeStatus>(req.status);
  const [quotedPrice, setQuotedPrice] = useState(
    String(req.quoted_price_pkr ?? req.estimated_price_pkr)
  );
  const [adminNotes, setAdminNotes] = useState(req.admin_notes || "");

  return (
    <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-bold text-[#3B2318]">
            {req.request_number}
          </span>
          <Badge variant="gold">{req.status.replace("_", " ")}</Badge>
          <span className="text-xs text-[#7A5C4D]">
            Est: {formatPKR(req.estimated_price_pkr)}
          </span>
        </div>

        <h3 className="font-display text-2xl font-semibold text-[#3B2318]">
          {req.size_lbs} lb {req.cake_flavor} ({req.shape})
        </h3>
        <p className="text-xs text-[#5C3D2E]">
          <strong>Style:</strong> {req.cake_type} · <strong>Frosting:</strong> {req.frosting} ·{" "}
          <strong>Theme:</strong> {req.theme}
        </p>
        <p className="text-xs text-[#5C3D2E]">
          <strong>Palette:</strong> {req.color_preferences} · <strong>Inscription:</strong>{" "}
          {req.cake_message || "None"}
        </p>
        {req.additional_instructions && (
          <p className="text-xs text-[#6E5141]">
            <strong>Notes:</strong> {req.additional_instructions}
          </p>
        )}
        <p className="text-xs text-[#7A5C4D] pt-1">
          Customer: {req.customer_name} ({req.customer_phone}, {req.customer_email}) · Delivery:{" "}
          {req.delivery_date} ({req.delivery_time})
        </p>

        {req.reference_image_url && (
          <div className="pt-2">
            <a
              href={req.reference_image_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block relative h-24 w-24 overflow-hidden rounded-xl border border-[#E8DDD0]"
            >
              <Image
                src={req.reference_image_url}
                alt="Reference design"
                fill
                className="object-cover"
              />
            </a>
          </div>
        )}
      </div>

      <div className="lg:col-span-4 space-y-3 border-t lg:border-t-0 lg:border-l border-[#E8DDD0] pt-4 lg:pt-0 lg:pl-6">
        <div>
          <label className="text-xs font-semibold text-[#5C3D2E]">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as CustomCakeStatus)}
            className="mt-1 h-10 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-xs font-semibold"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s.replace("_", " ")}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-[#5C3D2E]">Quoted Price (PKR)</label>
          <Input
            type="number"
            className="mt-1 h-10 text-xs"
            value={quotedPrice}
            onChange={(e) => setQuotedPrice(e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#5C3D2E]">Atelier Notes</label>
          <Input
            className="mt-1 h-10 text-xs"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Quote or production notes..."
          />
        </div>
        <Button
          size="sm"
          className="w-full"
          onClick={() => onSave(req.id, status, quotedPrice, adminNotes)}
        >
          Save Update
        </Button>
      </div>
    </div>
  );
}
