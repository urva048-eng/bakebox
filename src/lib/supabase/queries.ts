import {
  SAMPLE_CATEGORIES,
  SAMPLE_PRODUCTS,
  SAMPLE_REVIEWS,
  SAMPLE_STORE_SETTINGS,
} from "@/lib/sample-data";
import type { Category, Product, Review, StoreSettings } from "@/types/database";
import { createServerSupabaseClient } from "./server";
import { isSupabaseConfigured } from "./config";

export interface CatalogueResult {
  categories: Category[];
  products: Product[];
  reviews: Review[];
  settings: StoreSettings;
  isPreviewMode: boolean;
}

export async function getStoreSettings(): Promise<{
  settings: StoreSettings;
  isPreviewMode: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { settings: SAMPLE_STORE_SETTINGS, isPreviewMode: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { settings: SAMPLE_STORE_SETTINGS, isPreviewMode: true };

    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return { settings: SAMPLE_STORE_SETTINGS, isPreviewMode: true };
    }
    return { settings: data as StoreSettings, isPreviewMode: false };
  } catch {
    return { settings: SAMPLE_STORE_SETTINGS, isPreviewMode: true };
  }
}

export async function getCategories(): Promise<{
  categories: Category[];
  isPreviewMode: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { categories: SAMPLE_CATEGORIES, isPreviewMode: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { categories: SAMPLE_CATEGORIES, isPreviewMode: true };

    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return { categories: SAMPLE_CATEGORIES, isPreviewMode: true };
    }
    return { categories: data as Category[], isPreviewMode: false };
  } catch {
    return { categories: SAMPLE_CATEGORIES, isPreviewMode: true };
  }
}

export async function getProducts(filters?: {
  categorySlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featuredOnly?: boolean;
}): Promise<{ products: Product[]; isPreviewMode: boolean }> {
  let products: Product[] = [];
  let isPreviewMode = !isSupabaseConfigured();

  if (!isPreviewMode) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("products")
          .select("*, category:categories(*), inventory(*)")
          .eq("is_active", true)
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          products = data.map((row) => ({
            ...row,
            inventory: Array.isArray(row.inventory) ? row.inventory[0] ?? null : row.inventory,
          })) as Product[];
        } else {
          isPreviewMode = true;
        }
      }
    } catch {
      isPreviewMode = true;
    }
  }

  if (isPreviewMode) {
    products = SAMPLE_PRODUCTS;
  }

  let filtered = [...products];

  if (filters?.categorySlug && filters.categorySlug !== "all") {
    filtered = filtered.filter(
      (p) => p.category?.slug === filters.categorySlug
    );
  }

  if (filters?.featuredOnly) {
    filtered = filtered.filter((p) => p.is_featured);
  }

  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q) ||
        p.occasions.some((o) => o.toLowerCase().includes(q))
    );
  }

  if (typeof filters?.minPrice === "number" && Number.isFinite(filters.minPrice)) {
    filtered = filtered.filter((p) => Number(p.base_price_pkr) >= filters.minPrice!);
  }

  if (typeof filters?.maxPrice === "number" && Number.isFinite(filters.maxPrice)) {
    filtered = filtered.filter((p) => Number(p.base_price_pkr) <= filters.maxPrice!);
  }

  switch (filters?.sort) {
    case "price_asc":
      filtered.sort((a, b) => Number(a.base_price_pkr) - Number(b.base_price_pkr));
      break;
    case "price_desc":
      filtered.sort((a, b) => Number(b.base_price_pkr) - Number(a.base_price_pkr));
      break;
    case "rating":
      filtered.sort((a, b) => Number(b.average_rating) - Number(a.average_rating));
      break;
    case "bestsellers":
      filtered.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller));
      break;
    default:
      filtered.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
      break;
  }

  return { products: filtered, isPreviewMode };
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  reviews: Review[];
  relatedProducts: Product[];
  isPreviewMode: boolean;
}> {
  const { products, isPreviewMode } = await getProducts();
  const product = products.find((p) => p.slug === slug) ?? null;

  if (!product) {
    return { product: null, reviews: [], relatedProducts: [], isPreviewMode };
  }

  let reviews: Review[] = SAMPLE_REVIEWS.filter((r) => r.product_id === product.id);

  if (!isPreviewMode && isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from("reviews")
          .select("*")
          .eq("product_id", product.id)
          .eq("status", "approved")
          .order("created_at", { ascending: false });
        if (data) {
          reviews = data as Review[];
        }
      }
    } catch {
      // Keep empty/sample fallback
    }
  }

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category_id === product.category_id)
    .slice(0, 4);

  return {
    product,
    reviews,
    relatedProducts:
      relatedProducts.length > 0
        ? relatedProducts
        : products.filter((p) => p.id !== product.id).slice(0, 4),
    isPreviewMode,
  };
}

export async function getApprovedTestimonials(): Promise<{
  reviews: Review[];
  isPreviewMode: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { reviews: SAMPLE_REVIEWS, isPreviewMode: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { reviews: SAMPLE_REVIEWS, isPreviewMode: true };

    const { data, error } = await supabase
      .from("reviews")
      .select("*, product:products(title, slug)")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(6);

    if (error || !data || data.length === 0) {
      return { reviews: SAMPLE_REVIEWS, isPreviewMode: true };
    }
    return { reviews: data as Review[], isPreviewMode: false };
  } catch {
    return { reviews: SAMPLE_REVIEWS, isPreviewMode: true };
  }
}
