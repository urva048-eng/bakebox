"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { PAYMENT_STATUS_LABELS, formatPKR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PaymentRecord, PaymentStatus } from "@/types/database";

export function AdminPaymentsClient({
  initialPayments,
}: {
  initialPayments: PaymentRecord[];
}) {
  const [payments, setPayments] = useState(initialPayments);

  const updatePaymentStatus = async (
    payment: PaymentRecord,
    status: PaymentStatus
  ) => {
    const res = await fetch("/api/admin/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paymentId: payment.id,
        orderId: payment.order_id,
        status,
        notes: `Updated by admin to ${status}`,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to update payment.");
    } else {
      setPayments((prev) =>
        prev.map((p) => (p.id === payment.id ? { ...p, ...data.payment } : p))
      );
      toast.success(`Payment marked as ${PAYMENT_STATUS_LABELS[status]}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Payments &amp; Bank Transfer Verification
        </h1>
        <p className="text-sm text-[#6E5141]">
          Review IBFT bank transfer references, COD collections, and gateway settlements.
        </p>
      </div>

      {payments.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DFD2C3] bg-[#FFFDF9] p-12 text-center text-sm text-[#7A5C4D]">
          No payment records yet.
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map((pay) => (
            <div
              key={pay.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#3B2318]">
                    {pay.order?.order_number || pay.order_id}
                  </span>
                  <Badge
                    variant={
                      pay.status === "paid"
                        ? "success"
                        : pay.status === "failed"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {PAYMENT_STATUS_LABELS[pay.status]}
                  </Badge>
                </div>
                <p className="text-xs text-[#5C3D2E]">
                  {pay.order?.customer_name} · Method:{" "}
                  <strong className="uppercase">{pay.payment_method.replace("_", " ")}</strong>
                  {pay.bank_reference ? ` · Ref: ${pay.bank_reference}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-base font-bold text-[#3B2318]">
                  {formatPKR(pay.amount_pkr)}
                </span>
                {pay.status !== "paid" && (
                  <Button
                    size="sm"
                    onClick={() => updatePaymentStatus(pay, "paid")}
                  >
                    Verify &amp; Mark Paid
                  </Button>
                )}
                {pay.status !== "failed" && pay.status !== "paid" && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => updatePaymentStatus(pay, "failed")}
                  >
                    Reject
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
