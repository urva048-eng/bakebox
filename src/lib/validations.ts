import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(/^(\+92|0)?3\d{9}$/, "Enter a valid Pakistani mobile number (e.g. 03001234567)."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required."),
  customerEmail: z.string().email("Valid email address is required."),
  customerPhone: z
    .string()
    .trim()
    .min(10, "Valid phone number is required.")
    .max(20, "Phone number is too long."),
  deliveryAddress: z.string().trim().min(8, "Complete street address is required."),
  deliveryCity: z.string().trim().min(2, "Please select a delivery city."),
  deliveryDate: z.string().min(4, "Please choose a delivery date."),
  deliveryTimeSlot: z.string().min(3, "Please select a delivery time slot."),
  orderNotes: z.string().max(500).optional().default(""),
  couponCode: z.string().max(40).optional().default(""),
  paymentMethod: z.enum(["cod", "bank_transfer", "online_gateway"]),
  bankReference: z.string().max(120).optional().default(""),
  items: z
    .array(
      z.object({
        product_id: z.string().nullable(),
        item_type: z.enum(["product", "gift_box"]),
        title: z.string().min(1),
        image_url: z.string().optional().default(""),
        selected_size: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
        metadata: z.record(z.string(), z.unknown()).optional().default({}),
      })
    )
    .min(1, "Your cart is empty."),
});

export const customCakeSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required."),
  customerEmail: z.string().email("Valid email is required."),
  customerPhone: z.string().trim().min(10, "Valid Pakistani phone number is required."),
  cakeFlavor: z.string().min(2, "Select a cake flavor."),
  cakeType: z.string().min(2, "Select a cake style."),
  sizeLbs: z.coerce.number().int().min(1).max(5),
  shape: z.string().min(2, "Select a cake shape."),
  theme: z.string().min(2, "Select or describe a theme."),
  frosting: z.string().min(2, "Select a frosting type."),
  colorPreferences: z.string().trim().min(2, "Specify color preferences."),
  cakeMessage: z.string().max(120).optional().default(""),
  additionalInstructions: z.string().max(800).optional().default(""),
  hasGoldLeaf: z.boolean().optional().default(false),
  referenceImageUrl: z.string().nullable().optional().default(null),
  deliveryDate: z.string().min(4, "Choose a delivery date."),
  deliveryTime: z.string().min(3, "Choose a delivery time slot."),
});

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(4, "Order ID is required."),
  contact: z.string().trim().min(4, "Email or phone number is required."),
});

export const reviewSchema = z.object({
  productId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(2, "Review title is required.").max(100),
  comment: z.string().trim().min(8, "Please write at least 8 characters.").max(1000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Your name is required."),
  email: z.string().email("Valid email is required."),
  phone: z.string().max(20).optional().default(""),
  subject: z.string().trim().min(3, "Subject is required.").max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(1500),
});

export const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export const addressSchema = z.object({
  label: z.string().trim().min(2, "Label is required (e.g. Home, Office)."),
  recipientName: z.string().trim().min(2, "Recipient name is required."),
  phone: z.string().trim().min(10, "Valid phone number is required."),
  streetAddress: z.string().trim().min(6, "Street address is required."),
  area: z.string().trim().min(2, "Sector / Phase / Area is required."),
  city: z.string().trim().min(2, "City is required."),
  postalCode: z.string().max(12).optional().default(""),
  deliveryNotes: z.string().max(300).optional().default(""),
  isDefault: z.boolean().optional().default(false),
});

export const productAdminSchema = z.object({
  title: z.string().trim().min(3, "Product title is required."),
  slug: z.string().trim().min(3, "Slug is required."),
  categoryId: z.string().uuid("Select a valid category."),
  shortDescription: z.string().trim().min(10, "Short description is required."),
  description: z.string().trim().min(20, "Full description is required."),
  basePricePkr: z.coerce.number().min(100, "Price must be at least PKR 100."),
  compareAtPricePkr: z.coerce.number().nullable().optional(),
  preparationHours: z.coerce.number().int().min(1).max(240),
  stockQuantity: z.coerce.number().int().min(0),
  images: z.array(z.string().min(1)).min(1, "At least one image URL is required."),
  ingredients: z.array(z.string()).default([]),
  allergens: z.array(z.string()).default([]),
  occasions: z.array(z.string()).default([]),
  availableSizes: z
    .array(
      z.object({
        label: z.string().min(1),
        price_pkr: z.coerce.number().min(1),
      })
    )
    .default([]),
  isFeatured: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isSpecialOffer: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
