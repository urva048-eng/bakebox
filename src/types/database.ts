export type UserRole = "customer" | "admin";

export type OrderStatus =
  | "order_placed"
  | "order_confirmed"
  | "baking_in_progress"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "bank_transfer" | "online_gateway";

export type PaymentStatus =
  | "cod_pending"
  | "pending_verification"
  | "paid"
  | "failed"
  | "refunded";

export type CustomCakeStatus =
  | "submitted"
  | "under_review"
  | "approved"
  | "deposit_paid"
  | "in_production"
  | "completed"
  | "rejected";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface ProductSize {
  label: string;
  price_pkr: number;
}

export interface InventoryRecord {
  id?: string;
  product_id: string;
  sku: string | null;
  stock_quantity: number;
  low_stock_threshold: number;
  is_available: boolean;
}

export interface Product {
  id: string;
  category_id: string;
  category?: Category;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  images: string[];
  base_price_pkr: number;
  compare_at_price_pkr: number | null;
  available_sizes: ProductSize[];
  ingredients: string[];
  allergens: string[];
  preparation_hours: number;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_special_offer: boolean;
  is_sample_data: boolean;
  is_active: boolean;
  occasions: string[];
  dietary_tags: string[];
  average_rating: number;
  review_count: number;
  inventory?: InventoryRecord | null;
  created_at?: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_pkr: number;
  max_discount_pkr: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  is_verified_purchase: boolean;
  is_sample_review: boolean;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  product?: { title: string; slug: string };
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  street_address: string;
  area: string;
  city: string;
  postal_code: string;
  delivery_notes: string;
  is_default: boolean;
  created_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  item_type: "product" | "gift_box" | "custom_cake";
  title: string;
  image_url: string;
  selected_size: string;
  quantity: number;
  unit_price_pkr: number;
  line_total_pkr: number;
  metadata: Record<string, unknown>;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  delivery_city: string;
  delivery_date: string;
  delivery_time_slot: string;
  order_notes: string;
  coupon_code: string | null;
  subtotal_pkr: number;
  discount_pkr: number;
  delivery_fee_pkr: number;
  total_pkr: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  status_history: OrderStatusEvent[];
  items?: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  user_id: string | null;
  payment_method: PaymentMethod;
  amount_pkr: number;
  currency: string;
  status: PaymentStatus;
  provider: string;
  provider_reference: string | null;
  bank_reference: string | null;
  receipt_url: string | null;
  verified_by: string | null;
  verified_at: string | null;
  notes: string;
  created_at: string;
  order?: {
    order_number: string;
    customer_name: string;
    customer_email: string;
    order_status: OrderStatus;
  };
}

export interface CustomCakeRequest {
  id: string;
  request_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  cake_flavor: string;
  cake_type: string;
  size_lbs: number;
  shape: string;
  theme: string;
  frosting: string;
  color_preferences: string;
  cake_message: string;
  additional_instructions: string;
  reference_image_url: string | null;
  delivery_date: string;
  delivery_time: string;
  estimated_price_pkr: number;
  quoted_price_pkr: number | null;
  status: CustomCakeStatus;
  admin_notes: string;
  created_at: string;
}

export interface DeliveryCityConfig {
  city: string;
  fee_pkr: number;
  active: boolean;
}

export interface BankDetailsConfig {
  bank_name: string;
  account_title: string;
  account_number: string;
  iban: string;
}

export interface CustomCakePricingConfig {
  base_per_lb_pkr: number;
  fondant_surcharge_pkr: number;
  tier_surcharge_pkr: number;
  floral_theme_surcharge_pkr: number;
  gold_leaf_surcharge_pkr: number;
}

export interface StoreSettings {
  id: number;
  business_name: string;
  tagline: string;
  support_email: string;
  support_phone: string;
  whatsapp_number: string;
  address: string;
  delivery_cities: DeliveryCityConfig[];
  free_delivery_threshold_pkr: number;
  bank_details: BankDetailsConfig;
  custom_cake_pricing: CustomCakePricingConfig;
}

export interface CartItem {
  id: string; // Unique key: productId::size OR giftbox::timestamp
  product_id: string | null;
  slug?: string;
  item_type: "product" | "gift_box";
  title: string;
  image_url: string;
  selected_size: string;
  unit_price_pkr: number;
  quantity: number;
  max_stock: number;
  metadata?: Record<string, unknown>;
}
