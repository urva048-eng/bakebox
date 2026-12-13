"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { BakeBoxLogo } from "@/components/brand/BakeBoxLogo";

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to subscribe right now.");
      } else {
        toast.success(data.message || "Welcome to the BakeBox Atelier Club!");
        setEmail("");
      }
    } catch {
      toast.error("Network error while subscribing.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923001234567";

  return (
    <footer className="border-t border-[#E8DDD0] bg-[#2D1A12] text-[#FAF5EE]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <BakeBoxLogo light showTagline />
            <p className="text-sm leading-relaxed text-[#E3D5C5]">
              Freshly Baked. Beautifully Delivered. Handcrafted celebration cakes,
              patisserie boxes, and bespoke wedding centerpieces across Pakistan.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {["Lahore", "Karachi", "Islamabad", "Rawalpindi"].map((city) => (
                <span
                  key={city}
                  className="rounded-full border border-[#C59B5F]/35 px-2.5 py-0.5 text-[11px] text-[#E7C792]"
                >
                  {city}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#FFFDF9] mb-4">
              Explore BakeBox
            </h4>
            <ul className="space-y-2.5 text-sm text-[#DFD1C2]">
              <li><Link href="/shop" className="hover:text-[#E7C792] transition-colors">Shop All Creations</Link></li>
              <li><Link href="/custom-cake" className="hover:text-[#E7C792] transition-colors">Custom Cake Designer</Link></li>
              <li><Link href="/gift-box" className="hover:text-[#E7C792] transition-colors">Gift Box Builder</Link></li>
              <li><Link href="/track-order" className="hover:text-[#E7C792] transition-colors">Track Your Order</Link></li>
              <li><Link href="/about" className="hover:text-[#E7C792] transition-colors">Our Patisserie Story</Link></li>
              <li><Link href="/faq" className="hover:text-[#E7C792] transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Contact & Policies */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#FFFDF9] mb-4">
              Concierge & Support
            </h4>
            <ul className="space-y-3 text-sm text-[#DFD1C2]">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#C59B5F] shrink-0 mt-0.5" />
                <span>24-B Main Boulevard, Gulberg III, Lahore, Pakistan</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#C59B5F] shrink-0" />
                <a href="tel:+923001234567" className="hover:text-[#E7C792]">+92 300 1234567</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#C59B5F] shrink-0" />
                <a href="mailto:hello@bakebox.pk" className="hover:text-[#E7C792]">hello@bakebox.pk</a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                    "Assalam-o-Alaikum BakeBox! I would like help with an order."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366]/15 border border-[#25D366]/40 px-3.5 py-1.5 text-xs font-medium text-[#A9F5C2] hover:bg-[#25D366]/25 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
            <div className="mt-5 flex gap-4 text-xs text-[#C7B5A3]">
              <Link href="/privacy-policy" className="hover:text-[#FFFDF9]">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-[#FFFDF9]">Terms & Conditions</Link>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#FFFDF9] mb-3">
              The Patisserie Letter
            </h4>
            <p className="text-sm text-[#DFD1C2] mb-4 leading-relaxed">
              Receive seasonal menu drops, Eid hamper previews, and subscriber-only invitations.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <div className="flex items-center rounded-full bg-[#3E271D] border border-[#C59B5F]/35 p-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 bg-transparent px-3.5 py-2 text-sm text-[#FFFDF9] placeholder:text-[#B8A492] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-9 items-center gap-1.5 rounded-full bg-[#C59B5F] px-4 text-xs font-semibold text-[#2D1A12] hover:bg-[#D5AD72] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? "..." : "Join"}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#FAF5EE]/12 pt-6 text-xs text-[#C4B2A0] sm:flex-row">
          <p>© {new Date().getFullYear()} BakeBox Patisserie Pakistan. All rights reserved.</p>
          <p>Freshly Baked. Beautifully Delivered.</p>
        </div>
      </div>
    </footer>
  );
}
