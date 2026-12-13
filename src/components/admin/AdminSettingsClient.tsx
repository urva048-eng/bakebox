"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DeliveryCityConfig, StoreSettings } from "@/types/database";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: StoreSettings;
}) {
  const [businessName, setBusinessName] = useState(initialSettings.business_name);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [supportEmail, setSupportEmail] = useState(initialSettings.support_email);
  const [supportPhone, setSupportPhone] = useState(initialSettings.support_phone);
  const [whatsappNumber, setWhatsappNumber] = useState(initialSettings.whatsapp_number);
  const [address, setAddress] = useState(initialSettings.address);
  const [freeThreshold, setFreeThreshold] = useState(
    Number(initialSettings.free_delivery_threshold_pkr)
  );
  const [cities, setCities] = useState<DeliveryCityConfig[]>(
    initialSettings.delivery_cities
  );
  const [bankDetails, setBankDetails] = useState(initialSettings.bank_details);
  const [saving, setSaving] = useState(false);

  const updateCityFee = (idx: number, fee: number) => {
    setCities((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, fee_pkr: fee } : c))
    );
  };

  const toggleCityActive = (idx: number) => {
    setCities((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, active: !c.active } : c))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: businessName,
          tagline,
          support_email: supportEmail,
          support_phone: supportPhone,
          whatsapp_number: whatsappNumber,
          address,
          free_delivery_threshold_pkr: freeThreshold,
          delivery_cities: cities,
          bank_details: bankDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save settings.");
      } else {
        toast.success("Store settings saved!");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Store &amp; Delivery Settings
        </h1>
        <p className="text-sm text-[#6E5141]">
          Configure business details, city delivery fees, and Meezan Bank transfer instructions.
        </p>
      </div>

      <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
          Business Information
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Business Name</Label>
            <Input className="mt-1.5" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          </div>
          <div>
            <Label>Tagline</Label>
            <Input className="mt-1.5" value={tagline} onChange={(e) => setTagline(e.target.value)} />
          </div>
          <div>
            <Label>Support Email</Label>
            <Input className="mt-1.5" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
          </div>
          <div>
            <Label>Support Phone</Label>
            <Input className="mt-1.5" value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} />
          </div>
          <div>
            <Label>WhatsApp Number (no +)</Label>
            <Input className="mt-1.5" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} />
          </div>
          <div>
            <Label>Free Delivery Threshold (PKR)</Label>
            <Input type="number" className="mt-1.5" value={freeThreshold} onChange={(e) => setFreeThreshold(Number(e.target.value))} />
          </div>
        </div>
        <div>
          <Label>Kitchen Address</Label>
          <Input className="mt-1.5" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
      </div>

      <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
          City Delivery Fees (PKR)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {cities.map((c, idx) => (
            <div
              key={c.city}
              className="flex items-center justify-between rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-3.5 gap-3"
            >
              <label className="flex items-center gap-2 text-sm font-semibold text-[#3B2318]">
                <input
                  type="checkbox"
                  checked={c.active}
                  onChange={() => toggleCityActive(idx)}
                />
                {c.city}
              </label>
              <Input
                type="number"
                className="w-28 h-9"
                value={c.fee_pkr}
                onChange={(e) => updateCityFee(idx, Number(e.target.value))}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
          Bank Transfer Details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Bank Name</Label>
            <Input
              className="mt-1.5"
              value={bankDetails.bank_name}
              onChange={(e) =>
                setBankDetails((b) => ({ ...b, bank_name: e.target.value }))
              }
            />
          </div>
          <div>
            <Label>Account Title</Label>
            <Input
              className="mt-1.5"
              value={bankDetails.account_title}
              onChange={(e) =>
                setBankDetails((b) => ({ ...b, account_title: e.target.value }))
              }
            />
          </div>
          <div>
            <Label>Account Number</Label>
            <Input
              className="mt-1.5"
              value={bankDetails.account_number}
              onChange={(e) =>
                setBankDetails((b) => ({ ...b, account_number: e.target.value }))
              }
            />
          </div>
          <div>
            <Label>IBAN</Label>
            <Input
              className="mt-1.5"
              value={bankDetails.iban}
              onChange={(e) =>
                setBankDetails((b) => ({ ...b, iban: e.target.value }))
              }
            />
          </div>
        </div>
      </div>

      <Button type="submit" size="lg" disabled={saving}>
        {saving ? "Saving Settings..." : "Save All Settings"}
      </Button>
    </form>
  );
}
