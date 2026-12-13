import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AccountDashboardClient } from "@/components/account/AccountDashboardClient";
import { Button } from "@/components/ui/button";
import type { Address, CustomCakeRequest, Order, Profile } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account",
};

export default async function AccountPage() {
  const session = await getCurrentSession();

  if (!session.configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Customer Account
        </h1>
        <p className="text-sm text-[#6E5141]">
          Connect your Supabase project credentials in <code>.env.local</code> to enable customer login, profiles, saved addresses, and order history.
        </p>
        <Button asChild>
          <Link href="/shop">Continue Browsing Catalogue</Link>
        </Button>
      </div>
    );
  }

  if (!session.user || !session.profile) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Sign In to Your Account
        </h1>
        <p className="text-sm text-[#6E5141]">
          Access your saved addresses, past orders, and custom cake designs.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link href="/login">Sign In</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/register">Register</Link>
          </Button>
        </div>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const [ordersRes, addressesRes, customRes] = supabase
    ? await Promise.all([
        supabase
          .from("orders")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("addresses")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("custom_cake_requests")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <AccountDashboardClient
      initialProfile={session.profile as Profile}
      initialOrders={(ordersRes.data ?? []) as Order[]}
      initialAddresses={(addressesRes.data ?? []) as Address[]}
      initialCustomCakes={(customRes.data ?? []) as CustomCakeRequest[]}
    />
  );
}
