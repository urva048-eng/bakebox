import { NextResponse } from "next/server";
import {
  calculateCartTotals,
  calculateGiftBoxPrice,
} from "@/lib/pricing";
import { SAMPLE_STORE_SETTINGS } from "@/lib/sample-data";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { generateOrderNumber } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validations";
import {
  isSafepayConfigured,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import type {
  Coupon,
  PaymentStatus,
  Product,
  StoreSettings,
} from "@/types/database";

export async function POST(request: Request) {
  const ip = getClientIdentifier(request);
  const limit = checkRateLimit(`orders:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many order attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database is not connected yet. Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.local to place live orders.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout fields." },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (input.paymentMethod === "online_gateway" && !isSafepayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Online payment gateway (Safepay) is not configured yet. Please select Cash on Delivery or Bank Transfer, or configure Safepay merchant credentials on the server.",
        },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    const serverClient = await createServerSupabaseClient();
    if (!admin || !serverClient) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const {
      data: { user },
    } = await serverClient.auth.getUser();

    // Fetch authoritative store settings
    const { data: settingsRow } = await admin
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    const settings: StoreSettings =
      (settingsRow as StoreSettings | null) ?? SAMPLE_STORE_SETTINGS;

    // Fetch authoritative product records & inventory for all product items
    const productIds = input.items
      .filter((i) => i.item_type === "product" && i.product_id)
      .map((i) => i.product_id as string);

    let productMap = new Map<string, Product>();
    if (productIds.length > 0) {
      const { data: dbProducts, error: prodError } = await admin
        .from("products")
        .select("*, inventory(*)")
        .in("id", productIds)
        .eq("is_active", true);

      if (prodError || !dbProducts) {
        return NextResponse.json(
          { error: "Unable to verify products from catalogue." },
          { status: 500 }
        );
      }

      productMap = new Map(
        dbProducts.map((p) => [
          p.id,
          {
            ...p,
            inventory: Array.isArray(p.inventory) ? p.inventory[0] ?? null : p.inventory,
          } as Product,
        ])
      );
    }

    // Recompute authoritative unit prices & verify stock
    const verifiedItems: {
      product_id: string | null;
      item_type: "product" | "gift_box";
      title: string;
      image_url: string;
      selected_size: string;
      quantity: number;
      unit_price_pkr: number;
      line_total_pkr: number;
      metadata: Record<string, unknown>;
    }[] = [];

    for (const item of input.items) {
      if (item.item_type === "gift_box") {
        const boxSizeId = String(item.metadata?.boxSizeId ?? "petite-6");
        const treatCounts = (item.metadata?.treatCounts ?? {}) as Record<string, number>;
        const hasRibbonCard = Boolean(item.metadata?.hasRibbonCard);
        const giftPricing = calculateGiftBoxPrice({
          boxSizeId,
          treatCounts,
          hasRibbonCard,
        });
        if (giftPricing.totalCount === 0) {
          return NextResponse.json(
            { error: "Custom gift box cannot be empty." },
            { status: 400 }
          );
        }
        verifiedItems.push({
          product_id: null,
          item_type: "gift_box",
          title: item.title,
          image_url: "/images/gift-box-luxury.jpg",
          selected_size: item.selected_size,
          quantity: item.quantity,
          unit_price_pkr: giftPricing.totalPkr,
          line_total_pkr: giftPricing.totalPkr * item.quantity,
          metadata: item.metadata ?? {},
        });
        continue;
      }

      if (!item.product_id || !productMap.has(item.product_id)) {
        return NextResponse.json(
          { error: `${item.title} is no longer available.` },
          { status: 400 }
        );
      }

      const dbProduct = productMap.get(item.product_id)!;
      const inv = dbProduct.inventory;
      if (inv && (!inv.is_available || inv.stock_quantity < item.quantity)) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${dbProduct.title}. Available: ${inv.stock_quantity}.`,
          },
          { status: 400 }
        );
      }

      const sizeMatch = dbProduct.available_sizes?.find(
        (s) => s.label === item.selected_size
      );
      const unitPrice = sizeMatch
        ? Number(sizeMatch.price_pkr)
        : Number(dbProduct.base_price_pkr);

      verifiedItems.push({
        product_id: dbProduct.id,
        item_type: "product",
        title: dbProduct.title,
        image_url: dbProduct.images[0] || "/images/hero-cake.jpg",
        selected_size: sizeMatch ? sizeMatch.label : item.selected_size,
        quantity: item.quantity,
        unit_price_pkr: unitPrice,
        line_total_pkr: unitPrice * item.quantity,
        metadata: item.metadata ?? {},
      });
    }

    // Verify coupon server-side
    let appliedCoupon: Coupon | null = null;
    if (input.couponCode.trim()) {
      const { data: couponRow } = await admin
        .from("coupons")
        .select("*")
        .ilike("code", input.couponCode.trim())
        .maybeSingle();

      if (!couponRow) {
        return NextResponse.json(
          { error: `Coupon "${input.couponCode}" is invalid.` },
          { status: 400 }
        );
      }
      appliedCoupon = couponRow as Coupon;
    }

    const totals = calculateCartTotals({
      items: verifiedItems,
      coupon: appliedCoupon,
      city: input.deliveryCity,
      deliveryCities: settings.delivery_cities,
      freeDeliveryThresholdPkr: Number(settings.free_delivery_threshold_pkr),
    });

    if (appliedCoupon && totals.couponError) {
      return NextResponse.json({ error: totals.couponError }, { status: 400 });
    }

    const orderNumber = generateOrderNumber();
    const initialPaymentStatus: PaymentStatus =
      input.paymentMethod === "cod" ? "cod_pending" : "pending_verification";

    const statusHistory = [
      {
        status: "order_placed",
        timestamp: new Date().toISOString(),
        note:
          input.paymentMethod === "cod"
            ? "Order placed via Cash on Delivery."
            : input.paymentMethod === "bank_transfer"
              ? "Order placed. Awaiting bank transfer verification."
              : "Order placed. Redirecting to payment gateway.",
      },
    ];

    const { data: createdOrder, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user?.id ?? null,
        customer_name: input.customerName,
        customer_email: input.customerEmail.toLowerCase(),
        customer_phone: input.customerPhone,
        delivery_address: input.deliveryAddress,
        delivery_city: input.deliveryCity,
        delivery_date: input.deliveryDate,
        delivery_time_slot: input.deliveryTimeSlot,
        order_notes: input.orderNotes,
        coupon_id: appliedCoupon?.id ?? null,
        coupon_code: appliedCoupon?.code ?? null,
        subtotal_pkr: totals.subtotalPkr,
        discount_pkr: totals.discountPkr,
        delivery_fee_pkr: totals.deliveryFeePkr,
        total_pkr: totals.totalPkr,
        payment_method: input.paymentMethod,
        payment_status: initialPaymentStatus,
        order_status: "order_placed",
        status_history: statusHistory,
      })
      .select("*")
      .single();

    if (orderError || !createdOrder) {
      return NextResponse.json(
        { error: "Failed to save order. Please try again." },
        { status: 500 }
      );
    }

    // Insert order items
    const { error: itemsError } = await admin.from("order_items").insert(
      verifiedItems.map((vi) => ({
        order_id: createdOrder.id,
        ...vi,
      }))
    );

    if (itemsError) {
      await admin.from("orders").delete().eq("id", createdOrder.id);
      return NextResponse.json(
        { error: "Failed to record order items." },
        { status: 500 }
      );
    }

    // Decrement inventory safely
    for (const item of verifiedItems) {
      if (item.product_id) {
        const dbProduct = productMap.get(item.product_id);
        if (dbProduct?.inventory) {
          const nextStock = Math.max(
            0,
            dbProduct.inventory.stock_quantity - item.quantity
          );
          await admin
            .from("inventory")
            .update({
              stock_quantity: nextStock,
              is_available: nextStock > 0,
            })
            .eq("product_id", item.product_id);
        }
      }
    }

    if (appliedCoupon) {
      await admin
        .from("coupons")
        .update({ used_count: appliedCoupon.used_count + 1 })
        .eq("id", appliedCoupon.id);
    }

    let gatewayCheckoutUrl: string | null = null;
    let providerReference: string | null = null;

    // Optional Safepay online payment initialization (never faked)
    if (input.paymentMethod === "online_gateway" && isSafepayConfigured()) {
      const baseUrl =
        process.env.SAFEPAY_ENV === "production"
          ? "https://api.getsafepay.com"
          : "https://sandbox.api.getsafepay.com";

      const safepayRes = await fetch(`${baseUrl}/order/v1/init`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: process.env.SAFEPAY_API_KEY,
          amount: totals.totalPkr,
          currency: "PKR",
          environment: process.env.SAFEPAY_ENV || "sandbox",
        }),
      });

      if (!safepayRes.ok) {
        return NextResponse.json(
          { error: "Payment gateway initialization failed. Try COD or Bank Transfer." },
          { status: 502 }
        );
      }

      const safepayData = await safepayRes.json();
      const token = safepayData?.data?.token;
      providerReference = token ?? null;

      if (token) {
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
        const checkoutBase =
          process.env.SAFEPAY_ENV === "production"
            ? "https://getsafepay.com/checkout/pay"
            : "https://sandbox.api.getsafepay.com/checkout/pay";

        const params = new URLSearchParams({
          tracker: token,
          order_id: orderNumber,
          redirect_url: `${siteUrl}/order-confirmation/${orderNumber}`,
          cancel_url: `${siteUrl}/checkout?cancelled=${orderNumber}`,
          env: process.env.SAFEPAY_ENV || "sandbox",
        });
        gatewayCheckoutUrl = `${checkoutBase}?${params.toString()}`;
      }
    }

    // Create Payment record
    await admin.from("payments").insert({
      order_id: createdOrder.id,
      user_id: user?.id ?? null,
      payment_method: input.paymentMethod,
      amount_pkr: totals.totalPkr,
      currency: "PKR",
      status: initialPaymentStatus,
      provider:
        input.paymentMethod === "online_gateway"
          ? "safepay"
          : input.paymentMethod,
      provider_reference: providerReference,
      bank_reference: input.bankReference || null,
      notes:
        input.paymentMethod === "bank_transfer"
          ? "Customer selected bank transfer; awaiting admin verification."
          : "",
    });

    return NextResponse.json({
      order: createdOrder,
      gatewayCheckoutUrl,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process checkout request." },
      { status: 400 }
    );
  }
}
