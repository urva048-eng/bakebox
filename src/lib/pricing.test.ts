import { describe, expect, it } from "vitest";
import {
  calculateCartTotals,
  calculateCustomCakeEstimate,
  calculateGiftBoxPrice,
  recommendCakes,
} from "./pricing";
import { SAMPLE_COUPONS, SAMPLE_PRODUCTS, SAMPLE_STORE_SETTINGS } from "./sample-data";

describe("BakeBox pricing & recommendation engine", () => {
  it("calculates subtotal, percentage coupon discount, and city delivery fee", () => {
    const result = calculateCartTotals({
      items: [
        { unit_price_pkr: 4500, quantity: 1 },
        { unit_price_pkr: 2100, quantity: 1 },
      ],
      coupon: SAMPLE_COUPONS[0], // BAKE10: 10% off min 3000, max 1500
      city: "Lahore",
      deliveryCities: SAMPLE_STORE_SETTINGS.delivery_cities,
      freeDeliveryThresholdPkr: 8000,
    });

    expect(result.subtotalPkr).toBe(6600);
    expect(result.discountPkr).toBe(660);
    expect(result.deliveryFeePkr).toBe(350);
    expect(result.totalPkr).toBe(6290);
  });

  it("grants complimentary delivery above threshold", () => {
    const result = calculateCartTotals({
      items: [{ unit_price_pkr: 4500, quantity: 2 }],
      coupon: null,
      city: "Karachi",
      deliveryCities: SAMPLE_STORE_SETTINGS.delivery_cities,
      freeDeliveryThresholdPkr: 8000,
    });

    expect(result.subtotalPkr).toBe(9000);
    expect(result.deliveryFeePkr).toBe(0);
    expect(result.totalPkr).toBe(9000);
  });

  it("rejects coupon when subtotal is below minimum order", () => {
    const result = calculateCartTotals({
      items: [{ unit_price_pkr: 1950, quantity: 1 }],
      coupon: SAMPLE_COUPONS[0], // min 3000
      city: "Islamabad",
      deliveryCities: SAMPLE_STORE_SETTINGS.delivery_cities,
      freeDeliveryThresholdPkr: 8000,
    });

    expect(result.discountPkr).toBe(0);
    expect(result.couponError).toContain("Minimum order");
  });

  it("computes custom cake estimate with fondant, tier, floral, and gold leaf surcharges", () => {
    const estimate = calculateCustomCakeEstimate({
      sizeLbs: 3,
      cakeType: "Multi-Tier Wedding / Nikah Cake",
      frosting: "Artisan Rolled Fondant",
      theme: "Royal Nikah / Bridal Elegance",
      hasGoldLeaf: true,
      pricing: SAMPLE_STORE_SETTINGS.custom_cake_pricing,
    });

    expect(estimate.basePkr).toBe(3 * 2600);
    expect(estimate.surcharges).toHaveLength(4);
    expect(estimate.totalPkr).toBe(7800 + 1500 + 2200 + 1200 + 900);
  });

  it("computes gift box price accurately", () => {
    const box = calculateGiftBoxPrice({
      boxSizeId: "signature-9",
      treatCounts: {
        "macaron-rose": 3,
        "brownie-fudge": 3,
      },
      hasRibbonCard: true,
    });

    expect(box.totalCount).toBe(6);
    expect(box.treatsTotalPkr).toBe(3 * 320 + 3 * 420);
    expect(box.packagingFeePkr).toBe(650);
    expect(box.cardFeePkr).toBe(250);
    expect(box.totalPkr).toBe(960 + 1260 + 650 + 250);
  });

  it("recommends top 3 matching cakes based on budget, occasion, and flavor", () => {
    const recs = recommendCakes({
      budgetPkr: 5000,
      occasion: "Birthday",
      flavorHint: "chocolate",
      products: SAMPLE_PRODUCTS,
    });

    expect(recs).toHaveLength(3);
    expect(recs[0].slug).toBe("belgian-dark-truffle-ganache");
  });
});
