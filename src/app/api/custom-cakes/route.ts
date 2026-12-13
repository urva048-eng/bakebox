import { NextResponse } from "next/server";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  customCakeSchema,
} from "@/lib/validations";
import { calculateCustomCakeEstimate } from "@/lib/pricing";
import { SAMPLE_STORE_SETTINGS } from "@/lib/sample-data";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { generateCustomCakeNumber } from "@/lib/utils";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import type { CustomCakePricingConfig } from "@/types/database";

export async function POST(request: Request) {
  const ip = getClientIdentifier(request);
  const limit = checkRateLimit(`custom-cake:${ip}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute." },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase credentials (including SUPABASE_SERVICE_ROLE_KEY) must be configured in .env.local to save custom cake requests.",
      },
      { status: 503 }
    );
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    let rawPayload: Record<string, unknown> = {};
    let referenceFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const jsonField = formData.get("payload");
      if (typeof jsonField === "string") {
        rawPayload = JSON.parse(jsonField);
      }
      const uploaded = formData.get("referenceImage");
      if (uploaded instanceof File && uploaded.size > 0) {
        referenceFile = uploaded;
      }
    } else {
      rawPayload = await request.json();
    }

    const parsed = customCakeSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid custom cake details." },
        { status: 400 }
      );
    }

    if (referenceFile) {
      if (
        !ALLOWED_IMAGE_MIME_TYPES.includes(
          referenceFile.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
        )
      ) {
        return NextResponse.json(
          { error: "Reference image must be JPG, PNG, or WebP." },
          { status: 400 }
        );
      }
      if (referenceFile.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "Reference image must be smaller than 5 MB." },
          { status: 400 }
        );
      }
    }

    const admin = createAdminSupabaseClient();
    const serverClient = await createServerSupabaseClient();
    if (!admin || !serverClient) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const {
      data: { user },
    } = await serverClient.auth.getUser();

    const { data: settingsRow } = await admin
      .from("store_settings")
      .select("custom_cake_pricing")
      .eq("id", 1)
      .maybeSingle();

    const pricing: CustomCakePricingConfig =
      (settingsRow?.custom_cake_pricing as CustomCakePricingConfig | undefined) ??
      SAMPLE_STORE_SETTINGS.custom_cake_pricing;

    const estimate = calculateCustomCakeEstimate({
      sizeLbs: parsed.data.sizeLbs,
      cakeType: parsed.data.cakeType,
      frosting: parsed.data.frosting,
      theme: parsed.data.theme,
      hasGoldLeaf: parsed.data.hasGoldLeaf,
      pricing,
    });

    const requestNumber = generateCustomCakeNumber();
    let referenceImageUrl: string | null = null;

    if (referenceFile) {
      const ext = referenceFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${requestNumber}-${Date.now()}.${ext}`;
      const arrayBuffer = await referenceFile.arrayBuffer();
      const { error: uploadError } = await admin.storage
        .from("custom-cake-references")
        .upload(filePath, Buffer.from(arrayBuffer), {
          contentType: referenceFile.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: "Failed to upload reference image. Check storage bucket policies." },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = admin.storage
        .from("custom-cake-references")
        .getPublicUrl(filePath);
      referenceImageUrl = publicUrlData.publicUrl;
    }

    const { data: inserted, error: insertError } = await admin
      .from("custom_cake_requests")
      .insert({
        request_number: requestNumber,
        user_id: user?.id ?? null,
        customer_name: parsed.data.customerName,
        customer_email: parsed.data.customerEmail,
        customer_phone: parsed.data.customerPhone,
        cake_flavor: parsed.data.cakeFlavor,
        cake_type: parsed.data.cakeType,
        size_lbs: parsed.data.sizeLbs,
        shape: parsed.data.shape,
        theme: parsed.data.theme,
        frosting: parsed.data.frosting,
        color_preferences: parsed.data.colorPreferences,
        cake_message: parsed.data.cakeMessage,
        additional_instructions: parsed.data.additionalInstructions,
        reference_image_url: referenceImageUrl,
        delivery_date: parsed.data.deliveryDate,
        delivery_time: parsed.data.deliveryTime,
        estimated_price_pkr: estimate.totalPkr,
        status: "submitted",
      })
      .select("*")
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: "Could not save custom cake request." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      request: inserted,
      message: `Custom cake request ${requestNumber} submitted successfully.`,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
