"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  MapPin,
  Package,
  Palette,
  Plus,
  Trash2,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/components/providers/CartProvider";
import { ORDER_STATUS_LABELS, formatPKR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Address, CustomCakeRequest, Order, Profile } from "@/types/database";

export function AccountDashboardClient({
  initialProfile,
  initialOrders,
  initialAddresses,
  initialCustomCakes,
}: {
  initialProfile: Profile;
  initialOrders: Order[];
  initialAddresses: Address[];
  initialCustomCakes: CustomCakeRequest[];
}) {
  const router = useRouter();
  const { refreshAuth } = useCart();

  const [fullName, setFullName] = useState(initialProfile.full_name || "");
  const [phone, setPhone] = useState(initialProfile.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [recipientName, setRecipientName] = useState(initialProfile.full_name || "");
  const [addrPhone, setAddrPhone] = useState(initialProfile.phone || "");
  const [streetAddress, setStreetAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Lahore");
  const [savingAddr, setSavingAddr] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setSavingProfile(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, phone })
      .eq("id", initialProfile.id);

    setSavingProfile(false);
    if (error) {
      toast.error(error.message);
    } else {
      await refreshAuth();
      toast.success("Profile updated.");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setSavingAddr(true);
    const { data, error } = await supabase
      .from("addresses")
      .insert({
        user_id: initialProfile.id,
        label: addrLabel,
        recipient_name: recipientName,
        phone: addrPhone,
        street_address: streetAddress,
        area,
        city,
      })
      .select("*")
      .single();

    setSavingAddr(false);
    if (error || !data) {
      toast.error(error?.message || "Could not save address.");
    } else {
      setAddresses((prev) => [data as Address, ...prev]);
      setStreetAddress("");
      setArea("");
      toast.success("Delivery address saved.");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("addresses").delete().eq("id", id);
    if (!error) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast.info("Address removed.");
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    await refreshAuth();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DDD0] pb-6">
        <div>
          <Badge variant="gold">Customer Atelier</Badge>
          <h1 className="mt-2 font-display text-4xl font-semibold text-[#3B2318]">
            Welcome, {fullName || initialProfile.email}
          </h1>
          <p className="text-sm text-[#6E5141]">{initialProfile.email}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {initialProfile.role === "admin" && (
            <Button variant="gold" asChild>
              <Link href="/admin">Open Admin Dashboard</Link>
            </Button>
          )}
          <Button variant="outline" asChild>
            <Link href="/account/orders">All Orders</Link>
          </Button>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6">
          <Package className="h-5 w-5 text-[#C59B5F]" />
          <p className="mt-3 font-display text-3xl font-bold text-[#3B2318]">
            {initialOrders.length}
          </p>
          <p className="text-xs text-[#7A5C4D]">Total Bakery Orders</p>
        </div>
        <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6">
          <Palette className="h-5 w-5 text-[#C59B5F]" />
          <p className="mt-3 font-display text-3xl font-bold text-[#3B2318]">
            {initialCustomCakes.length}
          </p>
          <p className="text-xs text-[#7A5C4D]">Custom Cake Requests</p>
        </div>
        <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6">
          <MapPin className="h-5 w-5 text-[#C59B5F]" />
          <p className="mt-3 font-display text-3xl font-bold text-[#3B2318]">
            {addresses.length}
          </p>
          <p className="text-xs text-[#7A5C4D]">Saved Delivery Addresses</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile Management */}
        <div className="lg:col-span-5 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-5">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-[#C59B5F]" />
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              Profile Details
            </h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input
                required
                className="mt-1.5"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <Label>Phone Number</Label>
              <Input
                className="mt-1.5"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
              />
            </div>
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </div>

        {/* Saved Addresses */}
        <div className="lg:col-span-7 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            Saved Delivery Addresses
          </h2>

          {addresses.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex items-start justify-between rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-4 text-xs"
                >
                  <div className="space-y-1">
                    <Badge variant="outline">{addr.label}</Badge>
                    <p className="font-semibold text-[#3B2318] pt-1">
                      {addr.recipient_name} · {addr.phone}
                    </p>
                    <p className="text-[#5C3D2E]">
                      {addr.street_address}, {addr.area}, {addr.city}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="p-1 text-[#8A6D5C] hover:text-rose-700 cursor-pointer"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddAddress}
            className="grid grid-cols-1 gap-3 border-t border-[#E8DDD0] pt-4 sm:grid-cols-2"
          >
            <Input
              required
              placeholder="Label (Home / Office)"
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
            />
            <Input
              required
              placeholder="Recipient Name"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
            />
            <Input
              required
              placeholder="Phone"
              value={addrPhone}
              onChange={(e) => setAddrPhone(e.target.value)}
            />
            <Input
              required
              placeholder="City (e.g. Lahore)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <Input
              required
              placeholder="Sector / Phase / Area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />
            <Input
              required
              placeholder="House & Street Address"
              value={streetAddress}
              onChange={(e) => setStreetAddress(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Button type="submit" variant="outline" disabled={savingAddr}>
                <Plus className="h-4 w-4" />
                {savingAddr ? "Saving..." : "Add Address"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Recent Orders & Custom Cake Requests */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              Recent Orders
            </h2>
            <Link href="/account/orders" className="text-xs font-semibold text-[#8A6531] hover:underline">
              View All
            </Link>
          </div>
          {initialOrders.length === 0 ? (
            <p className="text-sm text-[#7A5C4D]">You haven&apos;t placed an order yet.</p>
          ) : (
            <div className="space-y-3">
              {initialOrders.slice(0, 4).map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#3B2318]">{o.order_number}</p>
                    <p className="text-xs text-[#7A5C4D]">
                      {o.delivery_date} · {ORDER_STATUS_LABELS[o.order_status]}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatPKR(o.total_pkr)}</p>
                    <Link
                      href={`/track-order?order=${o.order_number}`}
                      className="text-xs text-[#8A6531] hover:underline"
                    >
                      Track
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
              Custom Cake Requests
            </h2>
            <Link href="/custom-cake" className="text-xs font-semibold text-[#8A6531] hover:underline">
              New Request
            </Link>
          </div>
          {initialCustomCakes.length === 0 ? (
            <p className="text-sm text-[#7A5C4D]">No custom cake requests submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {initialCustomCakes.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E8DDD0] bg-[#FAF5EE] p-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#3B2318]">
                      {req.request_number} · {req.size_lbs} lb {req.cake_flavor}
                    </p>
                    <p className="text-xs text-[#7A5C4D]">
                      {req.theme} · Delivery {req.delivery_date}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <Badge variant="gold">{req.status.replace("_", " ")}</Badge>
                    <p className="text-xs font-semibold">
                      {formatPKR(req.quoted_price_pkr ?? req.estimated_price_pkr)}
                    </p>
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
