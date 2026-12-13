import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validations";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ip = getClientIdentifier(request);
  const limit = checkRateLimit(`contact:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form data." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured yet. Please connect Supabase in .env.local or message us directly on WhatsApp.",
        },
        { status: 503 }
      );
    }

    const client = isServiceRoleConfigured()
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    if (!client) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const { error } = await client.from("contact_messages").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "new",
    });

    if (error) {
      return NextResponse.json(
        { error: "Could not save your message. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Thank you for reaching out! Our patisserie concierge will reply shortly.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
