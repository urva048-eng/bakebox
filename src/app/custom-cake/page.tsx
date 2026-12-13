"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Palette, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { calculateCustomCakeEstimate } from "@/lib/pricing";
import { SAMPLE_STORE_SETTINGS } from "@/lib/sample-data";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_UPLOAD_BYTES } from "@/lib/validations";
import { DELIVERY_TIME_SLOTS, formatPKR } from "@/lib/utils";
import { useCart } from "@/components/providers/CartProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const FLAVORS = [
  "Belgian Dark Chocolate Truffle",
  "Madagascar Vanilla & Rose Compote",
  "Red Velvet & Cream Cheese",
  "Lotus Biscoff Caramel",
  "Pistachio Saffron Cardamom",
  "Salted Caramel Hazelnut",
];

const CAKE_TYPES = [
  "Single-Tier Classic Celebration",
  "Tall Double-Barrel Couture Cake",
  "Multi-Tier Wedding / Nikah Cake",
  "Sculpted Theme Cake",
];

const SHAPES = ["Round", "Square", "Heart", "Hexagon"];
const THEMES = [
  "Minimalist Luxury & Pearls",
  "Botanical & Pressed Florals",
  "Royal Nikah / Bridal Elegance",
  "Birthday Milestone & Macarons",
  "Chocolate Drip & Truffles",
];
const FROSTINGS = [
  "Swiss Meringue Buttercream",
  "Belgian Dark Chocolate Ganache",
  "Whipped Cream Cheese Frosting",
  "Artisan Rolled Fondant",
];

export default function CustomCakePage() {
  const { profile, userEmail } = useCart();

  const [customerName, setCustomerName] = useState(profile?.full_name || "");
  const [customerEmail, setCustomerEmail] = useState(userEmail || "");
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || "");
  const [cakeFlavor, setCakeFlavor] = useState(FLAVORS[0]);
  const [cakeType, setCakeType] = useState(CAKE_TYPES[0]);
  const [sizeLbs, setSizeLbs] = useState(2);
  const [shape, setShape] = useState(SHAPES[0]);
  const [theme, setTheme] = useState(THEMES[0]);
  const [frosting, setFrosting] = useState(FROSTINGS[0]);
  const [colorPreferences, setColorPreferences] = useState("Warm Ivory, Blush Pink & Muted Gold");
  const [cakeMessage, setCakeMessage] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  const [hasGoldLeaf, setHasGoldLeaf] = useState(true);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState(DELIVERY_TIME_SLOTS[1]);
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<{
    request_number: string;
    estimated_price_pkr: number;
  } | null>(null);

  const estimate = useMemo(
    () =>
      calculateCustomCakeEstimate({
        sizeLbs,
        cakeType,
        frosting,
        theme,
        hasGoldLeaf,
        pricing: SAMPLE_STORE_SETTINGS.custom_cake_pricing,
      }),
    [sizeLbs, cakeType, frosting, theme, hasGoldLeaf]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      toast.error("Invalid file type. Please upload JPG, PNG, or WebP.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Image exceeds 5 MB limit. Please compress or choose a smaller file.");
      e.target.value = "";
      return;
    }

    setReferenceFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append(
        "payload",
        JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          cakeFlavor,
          cakeType,
          sizeLbs,
          shape,
          theme,
          frosting,
          colorPreferences,
          cakeMessage,
          additionalInstructions,
          hasGoldLeaf,
          deliveryDate,
          deliveryTime,
        })
      );
      if (referenceFile) {
        formData.append("referenceImage", referenceFile);
      }

      const res = await fetch("/api/custom-cakes", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Could not submit custom cake request.");
      } else {
        toast.success(data.message);
        setSubmittedRequest(data.request);
      }
    } catch {
      toast.error("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  };

  const [minDate] = useState(() =>
    new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().split("T")[0]
  );

  if (submittedRequest) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-[2rem] border border-[#E8DDD0] bg-[#FFFDF9] p-10 shadow-md space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <Badge variant="gold">Custom Cake Request Received</Badge>
          <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
            Request {submittedRequest.request_number}
          </h1>
          <p className="text-sm leading-relaxed text-[#5C3D2E]">
            Our head pastry artist is reviewing your design specification and reference inspiration.
            Estimated investment:{" "}
            <strong className="text-[#3B2318]">
              {formatPKR(submittedRequest.estimated_price_pkr)}
            </strong>
            . You can monitor approval status from your customer dashboard.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Button asChild>
              <Link href="/account">View in My Account</Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => setSubmittedRequest(null)}
            >
              Design Another Cake
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E8DDD0] pb-8">
        <Badge variant="gold">
          <Palette className="h-3.5 w-3.5" />
          BakeBox Bespoke Studio
        </Badge>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold text-[#3B2318]">
          Custom Cake Designer
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#6E5141]">
          Commission a one-of-a-kind centerpiece for birthdays, nikah ceremonies, bridal showers, and milestone dinners across Pakistan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Designer Controls */}
        <div className="lg:col-span-7 space-y-6 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            1. Cake Specifications
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Cake Flavor</Label>
              <select
                value={cakeFlavor}
                onChange={(e) => setCakeFlavor(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
              >
                {FLAVORS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>Cake Style</Label>
              <select
                value={cakeType}
                onChange={(e) => setCakeType(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
              >
                {CAKE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Size 1 lb - 5 lb */}
          <div>
            <Label>Weight (1 lb – 5 lb)</Label>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((lb) => (
                <button
                  key={lb}
                  type="button"
                  onClick={() => setSizeLbs(lb)}
                  className={`h-11 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                    sizeLbs === lb
                      ? "border-[#3B2318] bg-[#3B2318] text-[#FFFDF9]"
                      : "border-[#E2D6C8] bg-[#FAF5EE] text-[#3B2318] hover:border-[#C59B5F]"
                  }`}
                >
                  {lb} lb
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Shape</Label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
              >
                {SHAPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>Frosting Finish</Label>
              <select
                value={frosting}
                onChange={(e) => setFrosting(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
              >
                {FROSTINGS.map((fr) => (
                  <option key={fr} value={fr}>{fr}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <Label>Theme &amp; Aesthetic</Label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
            >
              {THEMES.map((th) => (
                <option key={th} value={th}>{th}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-[#3B2318]">
                24k Edible Gold Leaf Accents
              </p>
              <p className="text-xs text-[#7A5C4D]">
                Adds +{formatPKR(SAMPLE_STORE_SETTINGS.custom_cake_pricing.gold_leaf_surcharge_pkr)}
              </p>
            </div>
            <input
              type="checkbox"
              checked={hasGoldLeaf}
              onChange={(e) => setHasGoldLeaf(e.target.checked)}
              className="h-5 w-5 accent-[#3B2318]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Color Palette Preferences</Label>
              <Input
                required
                className="mt-1.5"
                value={colorPreferences}
                onChange={(e) => setColorPreferences(e.target.value)}
                placeholder="e.g. Ivory, Dusty Rose, Champagne Gold"
              />
            </div>

            <div>
              <Label>Cake Inscription / Message</Label>
              <Input
                className="mt-1.5"
                value={cakeMessage}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy 25th Birthday Zara"
              />
            </div>
          </div>

          <div>
            <Label>Additional Design Instructions</Label>
            <Textarea
              className="mt-1.5"
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
              placeholder="Describe floral placement, dietary notes, tier heights, or custom toppers..."
            />
          </div>

          {/* Reference Image Upload */}
          <div>
            <Label>Reference Inspiration Image (JPG, PNG, WebP · Max 5MB)</Label>
            <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DFD2C3] bg-[#FAF5EE] p-6 text-center hover:border-[#C59B5F] transition-colors">
              <Upload className="h-6 w-6 text-[#8A6531]" />
              <span className="mt-2 text-sm font-medium text-[#3B2318]">
                {referenceFile ? referenceFile.name : "Click to upload reference cake photo"}
              </span>
              <span className="mt-1 text-xs text-[#7A5C4D]">
                Validated securely for image type and file size
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <h2 className="pt-4 font-display text-2xl font-semibold text-[#3B2318]">
            2. Delivery &amp; Contact Details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Preferred Delivery Date</Label>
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
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
              >
                {DELIVERY_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label>Your Name</Label>
              <Input
                required
                className="mt-1.5"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full name"
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                required
                className="mt-1.5"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <Label>Phone / WhatsApp</Label>
              <Input
                required
                className="mt-1.5"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0300 1234567"
              />
            </div>
          </div>

          <Button type="submit" size="lg" disabled={submitting} className="w-full">
            <Sparkles className="h-4 w-4 text-[#E7C792]" />
            {submitting ? "Submitting Design Request..." : "Submit Custom Cake Request"}
          </Button>
        </div>

        {/* Live Dynamic Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 space-y-6 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              Live Bespoke Summary
            </h2>

            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#F5EDE2] border border-[#E8DDD0]">
              <Image
                src={previewUrl || "/images/prod-custom-cake.jpg"}
                alt="Custom cake preview"
                fill
                className="object-cover"
              />
              {cakeMessage && (
                <div className="absolute inset-x-4 bottom-4 rounded-xl bg-[#FFFDF9]/92 px-3 py-2 text-center backdrop-blur-sm border border-[#E8DDD0]">
                  <p className="font-display italic text-base text-[#3B2318]">
                    &ldquo;{cakeMessage}&rdquo;
                  </p>
                </div>
              )}
            </div>

            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#7A5C4D]">Flavor</dt>
                <dd className="font-medium text-right">{cakeFlavor}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#7A5C4D]">Size &amp; Shape</dt>
                <dd className="font-medium">{sizeLbs} lb · {shape}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#7A5C4D]">Style</dt>
                <dd className="font-medium text-right">{cakeType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#7A5C4D]">Frosting</dt>
                <dd className="font-medium text-right">{frosting}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#7A5C4D]">Theme</dt>
                <dd className="font-medium text-right">{theme}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#7A5C4D]">Palette</dt>
                <dd className="font-medium text-right">{colorPreferences}</dd>
              </div>
            </dl>

            <div className="border-t border-[#E8DDD0] pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#5C3D2E]">
                <span>Base Craft ({sizeLbs} lb)</span>
                <span>{formatPKR(estimate.basePkr)}</span>
              </div>
              {estimate.surcharges.map((s) => (
                <div key={s.label} className="flex justify-between text-[#5C3D2E]">
                  <span>{s.label}</span>
                  <span>+{formatPKR(s.amountPkr)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#E8DDD0] pt-3 text-lg font-bold text-[#3B2318]">
                <span>Estimated Total</span>
                <span>{formatPKR(estimate.totalPkr)}</span>
              </div>
              <p className="text-[11px] text-[#7A5C4D]">
                Final quote is confirmed by our pastry atelier once reference details are reviewed.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
