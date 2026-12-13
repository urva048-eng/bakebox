"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { BakeBoxLogo } from "@/components/brand/BakeBoxLogo";
import { useCart } from "@/components/providers/CartProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/custom-cake", label: "Custom Cake" },
  { href: "/gift-box", label: "Gift Box" },
  { href: "/track-order", label: "Track Order" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, profile, wishlistIds, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DDD0]/90 bg-[#FFFDF9]/92 backdrop-blur-md">
      {/* Top announcement ribbon */}
      <div className="bg-[#3B2318] text-[#FAF5EE] text-xs py-1.5 px-4 text-center tracking-wide">
        <span>
          Complimentary chilled delivery across Pakistan on orders above{" "}
          <strong className="text-[#E7C792]">PKR 8,000</strong> · Use code{" "}
          <strong className="text-[#F4D9D8]">BAKE10</strong> for 10% off
        </span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <BakeBoxLogo showTagline />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors relative py-1",
                  active
                    ? "text-[#3B2318] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-[#C59B5F]"
                    : "text-[#6D4E3E] hover:text-[#3B2318]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Icons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8DDD0] bg-[#FAF5EE] text-[#3B2318] hover:border-[#C59B5F] transition-colors cursor-pointer"
            aria-label="Search BakeBox products"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href="/wishlist"
            className="relative hidden sm:flex h-10 w-10 items-center justify-center rounded-full border border-[#E8DDD0] bg-[#FAF5EE] text-[#3B2318] hover:border-[#C59B5F] transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C59B5F] text-[10px] font-semibold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#C59B5F]/60 bg-[#C59B5F]/10 px-3 py-1.5 text-xs font-semibold text-[#7E5B29] hover:bg-[#C59B5F]/20 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            href={profile ? "/account" : "/login"}
            className="flex items-center gap-2 rounded-full border border-[#E8DDD0] bg-[#FAF5EE] px-3 py-2 text-xs font-medium text-[#3B2318] hover:border-[#C59B5F] transition-colors"
            aria-label={profile ? "Customer Account" : "Sign In"}
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline max-w-[100px] truncate">
              {profile?.full_name ? profile.full_name.split(" ")[0] : "Account"}
            </span>
          </Link>

          <Link
            href="/cart"
            className="relative flex h-10 items-center gap-2 rounded-full bg-[#3B2318] px-3.5 text-xs font-medium text-[#FFFDF9] hover:bg-[#523223] transition-colors shadow-sm"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="h-4 w-4 text-[#E7C792]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C59B5F] px-1.5 text-[11px] font-semibold text-[#FFFDF9]">
              {hydrated ? itemCount : 0}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#E8DDD0] bg-[#FAF5EE] text-[#3B2318]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E8DDD0] bg-[#FAF5EE] px-4 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A5C4D]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Belgian chocolate, Lotus cheesecake, birthday cakes..."
                autoFocus
                className="h-11 w-full rounded-full border border-[#DFD2C3] bg-[#FFFDF9] pl-10 pr-4 text-sm text-[#3B2318] placeholder:text-[#9A7F70] focus:outline-none focus:ring-2 focus:ring-[#C59B5F]"
              />
            </div>
            <button
              type="submit"
              className="h-11 rounded-full bg-[#3B2318] px-5 text-sm font-medium text-[#FFFDF9] hover:bg-[#523223] cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E8DDD0] bg-[#FFFDF9] px-4 py-5 lg:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                  pathname === link.href
                    ? "bg-[#F4D9D8]/50 text-[#3B2318]"
                    : "text-[#5C3D2E] hover:bg-[#FAF5EE]"
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#5C3D2E] hover:bg-[#FAF5EE]"
            >
              Wishlist ({wishlistIds.length})
            </Link>
            {profile?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[#C59B5F]/15 px-4 py-2.5 text-sm font-semibold text-[#8A6531]"
              >
                Admin Dashboard
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
