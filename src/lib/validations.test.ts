import { describe, expect, it } from "vitest";
import { checkoutSchema, customCakeSchema, registerSchema } from "./validations";

describe("BakeBox Zod validation schemas", () => {
  it("validates Pakistani mobile numbers in registration", () => {
    const valid = registerSchema.safeParse({
      fullName: "Ayesha Siddiqui",
      email: "ayesha@example.com",
      phone: "03001234567",
      password: "SecurePassword123",
    });
    expect(valid.success).toBe(true);

    const invalid = registerSchema.safeParse({
      fullName: "Ayesha",
      email: "ayesha@example.com",
      phone: "12345",
      password: "SecurePassword123",
    });
    expect(invalid.success).toBe(false);
  });

  it("rejects empty checkout carts", () => {
    const res = checkoutSchema.safeParse({
      customerName: "Bilal",
      customerEmail: "bilal@example.com",
      customerPhone: "03001234567",
      deliveryAddress: "House 12, Street 4, DHA Phase 5",
      deliveryCity: "Lahore",
      deliveryDate: "2026-12-20",
      deliveryTimeSlot: "01:00 PM - 04:00 PM",
      paymentMethod: "cod",
      items: [],
    });
    expect(res.success).toBe(false);
  });

  it("enforces custom cake weight bounds 1..5 lbs", () => {
    const tooHeavy = customCakeSchema.safeParse({
      customerName: "Zainab",
      customerEmail: "zainab@example.com",
      customerPhone: "03001234567",
      cakeFlavor: "Belgian Dark Chocolate Truffle",
      cakeType: "Single-Tier Classic Celebration",
      sizeLbs: 9,
      shape: "Round",
      theme: "Minimalist Luxury & Pearls",
      frosting: "Swiss Meringue Buttercream",
      colorPreferences: "Ivory & Gold",
      deliveryDate: "2026-12-24",
      deliveryTime: "04:00 PM - 07:00 PM",
    });
    expect(tooHeavy.success).toBe(false);
  });
});
