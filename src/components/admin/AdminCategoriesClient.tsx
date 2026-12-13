"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Category } from "@/types/database";

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/prod-birthday-floral.jpg");
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          image_url: imageUrl,
          display_order: categories.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create category.");
      } else {
        setCategories((prev) => [...prev, data.category]);
        setName("");
        setDescription("");
        toast.success("Category created.");
      }
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (cat: Category) => {
    const res = await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...cat,
        is_active: !cat.is_active,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? data.category : c))
      );
      toast.success("Category status updated.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Cannot delete category.");
    } else {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.info("Category deleted.");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#3B2318]">
          Bakery Categories
        </h1>
        <p className="text-sm text-[#6E5141]">
          Organize your storefront menu collections and visibility.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-6 sm:grid-cols-12 items-end"
      >
        <div className="sm:col-span-3">
          <Label>Category Name</Label>
          <Input
            required
            className="mt-1.5"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Eid Hampers"
          />
        </div>
        <div className="sm:col-span-4">
          <Label>Description</Label>
          <Input
            className="mt-1.5"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short collection summary"
          />
        </div>
        <div className="sm:col-span-3">
          <Label>Image URL</Label>
          <Input
            className="mt-1.5"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={creating} className="w-full h-11">
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between rounded-3xl border border-[#E8DDD0] bg-[#FFFDF9] p-5 gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl font-semibold text-[#3B2318]">
                  {cat.name}
                </h3>
                <Badge variant={cat.is_active ? "success" : "outline"}>
                  {cat.is_active ? "Active" : "Hidden"}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-[#6E5141]">{cat.description}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" variant="outline" onClick={() => toggleActive(cat)}>
                {cat.is_active ? "Hide" : "Activate"}
              </Button>
              <Button size="sm" variant="destructive" onClick={() => handleDelete(cat.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
