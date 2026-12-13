import { NextResponse } from "next/server";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";

export async function verifyAdminApi() {
  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return {
      error: NextResponse.json(
        { error: "Supabase service credentials are not configured." },
        { status: 503 }
      ),
      admin: null,
      userId: null,
    };
  }

  const serverClient = await createServerSupabaseClient();
  const admin = createAdminSupabaseClient();

  if (!serverClient || !admin) {
    return {
      error: NextResponse.json({ error: "Database unavailable." }, { status: 503 }),
      admin: null,
      userId: null,
    };
  }

  const {
    data: { user },
  } = await serverClient.auth.getUser();

  if (!user) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
      admin: null,
      userId: null,
    };
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    return {
      error: NextResponse.json({ error: "Admin privileges required." }, { status: 403 }),
      admin: null,
      userId: null,
    };
  }

  return { error: null, admin, userId: user.id };
}
