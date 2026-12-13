"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Edit2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { formatPKR, slugify } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Category, Product } from "@/types/database";

export function AdminProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [basePricePkr, setBasePricePkr] = useState(3500);
  const [compareAtPricePkr, setCompareAtPricePkr] = useState("");
  const [preparationHours, setPreparationHours] = useState(24);
  const [stockQuantity, setStockQuantity] = useState(15);
  const [imageUrl, setImageUrl] = useState("/images/prod-birthday-floral.jpg");
  const [ingredientsStr, setIngredientsStr] = useState("Organic butter, Belgian chocolate, Free-range eggs");
  const [allergensStr, setAllergensStr] = useState("Dairy, Eggs, Wheat (Gluten)");
  const [sizesStr, setSizesStr] = useState("1 lb:2800, 2 lb:4500");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isSpecialOffer, setIsSpecialOffer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategoryId(categories[0]?.id || "");
    setShortDescription("");
    setDescription("");
    setBasePricePkr(3500);
    setCompareAtPricePkr("");
    setPreparationHours(24);
    setStockQuantity(15);
    setImageUrl("/images/prod-birthday-floral.jpg");
    setIngredientsStr("Organic butter, Belgian chocolate, Free-range eggs");
    setAllergensStr("Dairy, Eggs, Wheat (Gluten)");
    setSizesStr("1 lb:2800, 2 lb:4500");
    setIsFeatured(false);
    setIsBestseller(false);
    setIsNewArrival(true);
    setIsSpecialOffer(false);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setCategoryId(p.category_id);
    setShortDescription(p.short_description);
    setDescription(p.description);
    setBasePricePkr(Number(p.base_price_pkr));
    setCompareAtPricePkr(p.compare_at_price_pkr ? String(p.compare_at_price_pkr) : "");
    setPreparationHours(p.preparation_hours);
    setStockQuantity(p.inventory?.stock_quantity ?? 10);
    setImageUrl(p.images[0] || "/images/hero-cake.jpg");
    setIngredientsStr(p.ingredients.join(", "));
    setAllergensStr(p.allergens.join(", "));
    setSizesStr(
      p.available_sizes.map((s) => `${s.label}:${s.price_pkr}`).join(", ")
    );
    setIsFeatured(p.is_featured);
    setIsBestseller(p.is_bestseller);
    setIsNewArrival(p.is_new_arrival);
    setIsSpecialOffer(p.is_special_offer);
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Upload failed.");
      } else {
        setImageUrl(data.url);
        toast.success("Image uploaded to Supabase Storage!");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const availableSizes = sizesStr
        .split(",")
        .map((pair) => pair.trim())
        .filter(Boolean)
        .map((pair) => {
          const [label, price] = pair.split(":");
          return {
            label: (label || "Standard").trim(),
            price_pkr: Number(price || basePricePkr),
          };
        });

      const payload = {
        ...(editingId ? { id: editingId } : {}),
        title,
        slug: slug || slugify(title),
        categoryId,
        shortDescription,
        description,
        basePricePkr: Number(basePricePkr),
        compareAtPricePkr: compareAtPricePkr ? Number(compareAtPricePkr) : null,
        preparationHours: Number(preparationHours),
        stockQuantity: Number(stockQuantity),
        images: [imageUrl],
        ingredients: ingredientsStr.split(",").map((s) => s.trim()).filter(Boolean),
        allergens: allergensStr.split(",").map((s) => s.trim()).filter(Boolean),
        availableSizes,
        isFeatured,
        isBestseller,
        isNewArrival,
        isSpecialOffer,
        isActive: true,
      };

      const res = await fetch("/api/admin/products", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save product.");
      } else {
        toast.success(editingId ? "Product updated!" : "Product created!");
        window.location.reload();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.info("Product deleted.");
    } else {
      toast.error("Failed to delete product.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
            Products Catalogue
          </h1>
          <p className="text-sm text-[#6E5141]">
            Add, edit, upload images, and configure sizes &amp; pricing in PKR.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setShowForm((v) => !v);
          }}
        >
          <Plus className="h-4 w-4" />
          {showForm ? "Close Editor" : "Add Product"}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:p-8 space-y-5 shadow-sm"
        >
          <h2 className="font-display text-2xl font-semibold text-[#3B2318]">
            {editingId ? "Edit Product" : "New Bakery Product"}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label>Product Title</Label>
              <Input
                required
                className="mt-1.5"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                }}
              />
            </div>
            <div>
              <Label>URL Slug</Label>
              <Input
                required
                className="mt-1.5"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>
            <div>
              <Label>Category</Label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2D6C8] bg-[#FAF5EE] px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <Label>Base Price (PKR)</Label>
              <Input
                type="number"
                required
                className="mt-1.5"
                value={basePricePkr}
                onChange={(e) => setBasePricePkr(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Compare-At Price</Label>
              <Input
                type="number"
                className="mt-1.5"
                value={compareAtPricePkr}
                onChange={(e) => setCompareAtPricePkr(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div>
              <Label>Prep Hours</Label>
              <Input
                type="number"
                required
                className="mt-1.5"
                value={preparationHours}
                onChange={(e) => setPreparationHours(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Initial Stock</Label>
              <Input
                type="number"
                required
                className="mt-1.5"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <Label>Short Description</Label>
            <Input
              required
              className="mt-1.5"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
            />
          </div>

          <div>
            <Label>Full Description</Label>
            <Textarea
              required
              className="mt-1.5"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Product Image URL or Upload</Label>
              <div className="mt-1.5 flex gap-2">
                <Input
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                <label className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-[#DFD2C3] bg-[#FAF5EE] px-4 text-xs font-semibold hover:border-[#C59B5F]">
                  <Upload className="h-4 w-4" />
                  {uploading ? "..." : "Upload"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <Label>Available Sizes (label:price, comma-separated)</Label>
              <Input
                className="mt-1.5"
                value={sizesStr}
                onChange={(e) => setSizesStr(e.target.value)}
                placeholder="1 lb:2800, 2 lb:4500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Ingredients (comma-separated)</Label>
              <Input
                className="mt-1.5"
                value={ingredientsStr}
                onChange={(e) => setIngredientsStr(e.target.value)}
              />
            </div>
            <div>
              <Label>Allergens (comma-separated)</Label>
              <Input
                className="mt-1.5"
                value={allergensStr}
                onChange={(e) => setAllergensStr(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isBestseller} onChange={(e) => setIsBestseller(e.target.checked)} />
              Bestseller
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} />
              New Arrival
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isSpecialOffer} onChange={(e) => setIsSpecialOffer(e.target.checked)} />
              Special Offer
            </label>
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Product" : "Create Product"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5 gap-4"
          >
            <div className="flex gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F5EDE2]">
                <Image
                  src={p.images[0] || "/images/hero-cake.jpg"}
                  alt={p.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[#8A6531]">
                  {p.category?.name}
                </p>
                <h3 className="font-display text-lg font-semibold text-[#3B2318] line-clamp-2">
                  {p.title}
                </h3>
                <p className="text-sm font-bold text-[#3B2318] mt-1">
                  {formatPKR(p.base_price_pkr)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#F0E6DA] pt-3">
              <div className="flex gap-1.5">
                <Badge variant="outline">
                  Stock: {p.inventory?.stock_quantity ?? 0}
                </Badge>
                {p.is_sample_data && <Badge variant="blush">Seed</Badge>}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(p.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
