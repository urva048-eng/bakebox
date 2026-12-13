import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validations";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ip = getClientIdentifier(request);
  const limit = checkRateLimit(`newsletter:${ip}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute before trying again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to save newsletter subscribers.",
        },
        { status: 503 }
      );
    }

    const client = isServiceRoleConfigured()
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    if (!client) {
      return NextResponse.json(
        { error: "Database client unavailable." },
        { status: 503 }
      );
    }

    const { error } = await client
      .from("newsletter_subscribers")
      .upsert(
        { email: parsed.data.email.toLowerCase(), is_active: true },
        { onConflict: "email" }
      );

    if (error) {
      return NextResponse.json(
        { error: "Could not save subscription. Please verify database migrations." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Subscribed! Look out for seasonal BakeBox drops in your inbox.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
