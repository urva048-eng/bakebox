"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  Cake,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  Settings,
  ShoppingBag,
  Store,
  Tag,
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BakeBoxLogo } from "@/components/brand/BakeBoxLogo";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Cake },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/custom-cakes", label: "Custom Cakes", icon: Palette },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ adminEmail }: { adminEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <BakeBoxLogo showTagline />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-[#3B2318]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {ADMIN_LINKS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#3B2318] text-[#FFFDF9] shadow-xs"
                    : "text-[#5C3D2E] hover:bg-[#F2E9DD]"
                )}
              >
                <item.icon className={cn("h-4 w-4", active ? "text-[#E7C792]" : "")} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#E8DDD0] pt-4">
        <p className="truncate text-xs text-[#7A5C4D]" title={adminEmail}>
          Signed in: <strong className="text-[#3B2318]">{adminEmail}</strong>
        </p>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl border border-[#E8DDD0] bg-[#FAF5EE] px-3 py-2 text-xs font-semibold text-[#3B2318] hover:border-[#C59B5F]"
        >
          <Store className="h-4 w-4 text-[#C59B5F]" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-[#E8DDD0] bg-[#FFFDF9] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-[#C59B5F]" />
          <span className="font-display text-xl font-bold text-[#3B2318]">
            BakeBox Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg border border-[#E8DDD0] p-2"
          aria-label="Open Admin Menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 bg-[#FFFDF9] border-r border-[#E8DDD0] shadow-xl">
            {navContent}
          </div>
          <div
            className="flex-1 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-[#E8DDD0] bg-[#FFFDF9] min-h-screen">
        {navContent}
      </aside>
    </>
  );
}
