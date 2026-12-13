import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentSession } from "@/lib/auth";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-800">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Admin Setup Required
        </h1>
        <p className="text-sm leading-relaxed text-[#5C3D2E]">
          The BakeBox Admin Dashboard requires Supabase credentials (
          <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
          <code>SUPABASE_SERVICE_ROLE_KEY</code>) in <code>.env.local</code>,
          plus an authenticated user whose <code>profiles.role</code> is{" "}
          <code>&apos;admin&apos;</code>.
        </p>
        <div className="rounded-2xl border border-[#E8DDD0] bg-[#FFFDF9] p-5 text-left text-xs font-mono text-[#3B2318]">
          UPDATE public.profiles SET role = &apos;admin&apos; WHERE email = &apos;owner@bakebox.pk&apos;;
        </div>
        <Button asChild>
          <Link href="/">Return to Storefront</Link>
        </Button>
      </div>
    );
  }

  const session = await getCurrentSession();
  if (!session.user || session.profile?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Authorized Admin Access Only
        </h1>
        <p className="text-sm text-[#6E5141]">
          Please sign in with an administrator account to access the BakeBox operations suite.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link href="/login?next=/admin">Admin Sign In</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">Storefront</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF5EE]">
      <AdminSidebar adminEmail={session.profile.email || session.user.email || "Admin"} />
      <div className="flex-1 min-w-0 p-4 sm:p-8">{children}</div>
    </div>
  );
}
