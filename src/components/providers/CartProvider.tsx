"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { CartItem, Profile } from "@/types/database";

const CART_STORAGE_KEY = "bakebox_cart_v1";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotalPkr: number;
  hydrated: boolean;
  userEmail: string | null;
  profile: Profile | null;
  wishlistIds: string[];
  addItem: (item: Omit<CartItem, "id"> & { id?: string }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, productTitle?: string) => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  const loadLocalCart = useCallback((keySuffix = "") => {
    try {
      const raw = localStorage.getItem(`${CART_STORAGE_KEY}${keySuffix}`);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
      return [];
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setUserEmail(null);
      setProfile(null);
      setWishlistIds([]);
      return;
    }

    setUserEmail(user.email ?? null);

    const [{ data: profileData }, { data: wishlistData }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("wishlist").select("product_id").eq("user_id", user.id),
    ]);

    setProfile((profileData as Profile | null) ?? null);
    setWishlistIds(
      (wishlistData ?? []).map((w: { product_id: string }) => w.product_id)
    );
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setItems(loadLocalCart());
      setHydrated(true);
      void refreshAuth();
    });

    const supabase = createClient();
    if (!supabase) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshAuth();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadLocalCart, refreshAuth]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      if (profile?.id) {
        localStorage.setItem(`${CART_STORAGE_KEY}_${profile.id}`, JSON.stringify(items));
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated, profile?.id]);

  const addItem = useCallback(
    (incoming: Omit<CartItem, "id"> & { id?: string }) => {
      const id =
        incoming.id ?? `${incoming.product_id ?? "custom"}::${incoming.selected_size}`;
      const maxAllowed = Math.max(1, incoming.max_stock || 50);

      setItems((prev) => {
        const existing = prev.find((item) => item.id === id);
        if (existing) {
          const nextQty = Math.min(maxAllowed, existing.quantity + incoming.quantity);
          if (nextQty === existing.quantity) {
            toast.info(`Maximum available quantity (${maxAllowed}) already in cart.`);
            return prev;
          }
          toast.success(`Updated ${incoming.title} quantity in your cart.`);
          return prev.map((item) =>
            item.id === id ? { ...item, quantity: nextQty } : item
          );
        }
        toast.success(`Added ${incoming.title} to your BakeBox cart.`);
        return [
          ...prev,
          {
            ...incoming,
            id,
            quantity: Math.min(maxAllowed, Math.max(1, incoming.quantity)),
          },
        ];
      });
    },
    []
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    toast.info("Item removed from cart.");
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const clamped = Math.min(Math.max(1, quantity), item.max_stock || 50);
        return { ...item, quantity: clamped };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string, productTitle?: string) => {
      const supabase = createClient();
      if (!supabase) {
        toast.info("Connect Supabase in .env.local to save wishlist items to your account.");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.info("Please sign in to save items to your wishlist.");
        return;
      }

      const exists = wishlistIds.includes(productId);
      if (exists) {
        const { error } = await supabase
          .from("wishlist")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", productId);
        if (!error) {
          setWishlistIds((prev) => prev.filter((id) => id !== productId));
          toast.info(`Removed ${productTitle ?? "item"} from wishlist.`);
        }
      } else {
        const { error } = await supabase
          .from("wishlist")
          .insert({ user_id: user.id, product_id: productId });
        if (!error) {
          setWishlistIds((prev) => [...prev, productId]);
          toast.success(`Saved ${productTitle ?? "item"} to your wishlist.`);
        }
      }
    },
    [wishlistIds]
  );

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotalPkr = items.reduce(
      (sum, i) => sum + i.unit_price_pkr * i.quantity,
      0
    );
    return {
      items,
      itemCount,
      subtotalPkr,
      hydrated,
      userEmail,
      profile,
      wishlistIds,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      toggleWishlist,
      refreshAuth,
    };
  }, [
    items,
    hydrated,
    userEmail,
    profile,
    wishlistIds,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    toggleWishlist,
    refreshAuth,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
