import type {
  Coupon,
  CustomCakePricingConfig,
  DeliveryCityConfig,
  Product,
} from "@/types/database";

export interface PricedLineItem {
  unit_price_pkr: number;
  quantity: number;
}

export interface CartCalculationInput {
  items: PricedLineItem[];
  coupon?: Coupon | null;
  city: string;
  deliveryCities: DeliveryCityConfig[];
  freeDeliveryThresholdPkr: number;
}

export interface CartCalculationResult {
  subtotalPkr: number;
  discountPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  couponError?: string;
}

export function calculateCouponDiscount(
  subtotalPkr: number,
  coupon: Coupon | null | undefined
): { discountPkr: number; error?: string } {
  if (!coupon) return { discountPkr: 0 };
  if (!coupon.is_active) {
    return { discountPkr: 0, error: "This coupon code is no longer active." };
  }
  const now = Date.now();
  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) {
    return { discountPkr: 0, error: "This coupon is not active yet." };
  }
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) {
    return { discountPkr: 0, error: "This coupon has expired." };
  }
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
    return { discountPkr: 0, error: "This coupon has reached its redemption limit." };
  }
  if (subtotalPkr < coupon.min_order_pkr) {
    return {
      discountPkr: 0,
      error: `Minimum order of PKR ${coupon.min_order_pkr.toLocaleString("en-PK")} required.`,
    };
  }

  let discount =
    coupon.discount_type === "percentage"
      ? Math.round((subtotalPkr * coupon.discount_value) / 100)
      : Math.round(coupon.discount_value);

  if (coupon.max_discount_pkr !== null && coupon.max_discount_pkr > 0) {
    discount = Math.min(discount, Math.round(coupon.max_discount_pkr));
  }
  discount = Math.min(discount, subtotalPkr);
  return { discountPkr: Math.max(0, discount) };
}

export function calculateDeliveryFee(
  subtotalAfterDiscountPkr: number,
  city: string,
  deliveryCities: DeliveryCityConfig[],
  freeDeliveryThresholdPkr: number
): number {
  if (subtotalAfterDiscountPkr <= 0) return 0;
  if (freeDeliveryThresholdPkr > 0 && subtotalAfterDiscountPkr >= freeDeliveryThresholdPkr) {
    return 0;
  }
  const matched = deliveryCities.find(
    (c) => c.active && c.city.toLowerCase() === city.trim().toLowerCase()
  );
  return matched ? Math.max(0, Math.round(matched.fee_pkr)) : 500;
}

export function calculateCartTotals(input: CartCalculationInput): CartCalculationResult {
  const subtotalPkr = Math.round(
    input.items.reduce(
      (sum, item) => sum + Math.max(0, item.unit_price_pkr) * Math.max(0, item.quantity),
      0
    )
  );
  const { discountPkr, error } = calculateCouponDiscount(subtotalPkr, input.coupon);
  const netSubtotal = Math.max(0, subtotalPkr - discountPkr);
  const deliveryFeePkr = calculateDeliveryFee(
    netSubtotal,
    input.city,
    input.deliveryCities,
    input.freeDeliveryThresholdPkr
  );
  const totalPkr = netSubtotal + deliveryFeePkr;

  return {
    subtotalPkr,
    discountPkr,
    deliveryFeePkr,
    totalPkr,
    couponError: error,
  };
}

export interface CustomCakeEstimateInput {
  sizeLbs: number;
  cakeType: string;
  frosting: string;
  theme: string;
  hasGoldLeaf?: boolean;
  pricing: CustomCakePricingConfig;
}

export function calculateCustomCakeEstimate(input: CustomCakeEstimateInput): {
  basePkr: number;
  surcharges: { label: string; amountPkr: number }[];
  totalPkr: number;
} {
  const lbs = Math.min(5, Math.max(1, Math.round(input.sizeLbs)));
  const basePkr = lbs * input.pricing.base_per_lb_pkr;
  const surcharges: { label: string; amountPkr: number }[] = [];

  if (input.frosting.toLowerCase().includes("fondant")) {
    surcharges.push({
      label: "Artisan Fondant Finish",
      amountPkr: input.pricing.fondant_surcharge_pkr,
    });
  }
  if (
    input.cakeType.toLowerCase().includes("tier") ||
    input.cakeType.toLowerCase().includes("sculpted")
  ) {
    surcharges.push({
      label: "Multi-Tier Structure",
      amountPkr: input.pricing.tier_surcharge_pkr,
    });
  }
  if (
    input.theme.toLowerCase().includes("floral") ||
    input.theme.toLowerCase().includes("nikah") ||
    input.theme.toLowerCase().includes("bridal")
  ) {
    surcharges.push({
      label: "Botanical / Bridal Craft",
      amountPkr: input.pricing.floral_theme_surcharge_pkr,
    });
  }
  if (input.hasGoldLeaf) {
    surcharges.push({
      label: "24k Edible Gold Leaf",
      amountPkr: input.pricing.gold_leaf_surcharge_pkr,
    });
  }

  const totalPkr =
    basePkr + surcharges.reduce((sum, item) => sum + item.amountPkr, 0);

  return { basePkr, surcharges, totalPkr };
}

export interface GiftBoxOption {
  id: string;
  name: string;
  pricePkr: number;
  category: string;
}

export const GIFT_BOX_SIZES = [
  {
    id: "petite-6",
    label: "Petite Keepsake Box (6 Treats)",
    maxItems: 6,
    packagingFeePkr: 450,
  },
  {
    id: "signature-9",
    label: "Signature Ribbon Hamper (9 Treats)",
    maxItems: 9,
    packagingFeePkr: 650,
  },
  {
    id: "grand-12",
    label: "Grand Atelier Hamper (12 Treats)",
    maxItems: 12,
    packagingFeePkr: 850,
  },
] as const;

export const GIFT_BOX_TREATS: GiftBoxOption[] = [
  { id: "macaron-rose", name: "Rose & Pistachio Macaron", pricePkr: 320, category: "Macarons" },
  { id: "macaron-chocolate", name: "Belgian Dark Ganache Macaron", pricePkr: 320, category: "Macarons" },
  { id: "brownie-fudge", name: "Salted Caramel Fudge Brownie", pricePkr: 420, category: "Brownies" },
  { id: "brownie-walnut", name: "Double Walnut Couverture Brownie", pricePkr: 440, category: "Brownies" },
  { id: "cookie-chunk", name: "NYC Dark Chocolate Sea Salt Cookie", pricePkr: 450, category: "Cookies" },
  { id: "cookie-pistachio", name: "Pistachio White Chocolate Cookie", pricePkr: 490, category: "Cookies" },
  { id: "cupcake-blush", name: "Blush Vanilla Rose Cupcake", pricePkr: 390, category: "Cupcakes" },
  { id: "cupcake-lotus", name: "Lotus Biscoff Swirl Cupcake", pricePkr: 420, category: "Cupcakes" },
  { id: "tart-berry", name: "Vanilla Custard Berry Tartlet", pricePkr: 480, category: "Pastries" },
];

export function calculateGiftBoxPrice(input: {
  boxSizeId: string;
  treatCounts: Record<string, number>;
  hasRibbonCard?: boolean;
}): {
  treatsTotalPkr: number;
  packagingFeePkr: number;
  cardFeePkr: number;
  totalPkr: number;
  totalCount: number;
} {
  const box = GIFT_BOX_SIZES.find((b) => b.id === input.boxSizeId) ?? GIFT_BOX_SIZES[0];
  let treatsTotalPkr = 0;
  let totalCount = 0;

  for (const [treatId, qty] of Object.entries(input.treatCounts)) {
    const treat = GIFT_BOX_TREATS.find((t) => t.id === treatId);
    if (treat && qty > 0) {
      treatsTotalPkr += treat.pricePkr * qty;
      totalCount += qty;
    }
  }

  const cardFeePkr = input.hasRibbonCard ? 250 : 0;
  const totalPkr = treatsTotalPkr + box.packagingFeePkr + cardFeePkr;

  return {
    treatsTotalPkr,
    packagingFeePkr: box.packagingFeePkr,
    cardFeePkr,
    totalPkr,
    totalCount,
  };
}

/**
 * Rule-based smart cake recommendation engine using budget, occasion, and flavor notes.
 */
export function recommendCakes(input: {
  budgetPkr: number;
  occasion: string;
  flavorHint?: string;
  products: Product[];
}): Product[] {
  const occasionLower = input.occasion.trim().toLowerCase();
  const flavorLower = (input.flavorHint ?? "").trim().toLowerCase();

  const scored = input.products
    .filter((p) => p.is_active)
    .map((product) => {
      let score = 0;
      const minSizePrice =
        product.available_sizes.length > 0
          ? Math.min(...product.available_sizes.map((s) => s.price_pkr))
          : product.base_price_pkr;

      if (minSizePrice <= input.budgetPkr) {
        score += 40;
      } else if (minSizePrice <= input.budgetPkr * 1.15) {
        score += 15;
      } else {
        score -= 20;
      }

      if (
        occasionLower &&
        product.occasions.some((occ) => occ.toLowerCase().includes(occasionLower))
      ) {
        score += 35;
      }

      if (flavorLower) {
        if (`${product.title} ${product.short_description}`.toLowerCase().includes(flavorLower)) {
          score += 30;
        } else if (product.ingredients.join(" ").toLowerCase().includes(flavorLower)) {
          score += 12;
        }
      }

      if (product.is_bestseller) score += 10;
      if (product.is_featured) score += 8;
      score += Math.round(product.average_rating * 2);

      return { product, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((item) => item.product);
}
