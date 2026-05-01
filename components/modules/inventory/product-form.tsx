"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FormState } from "@/app/(dashboard)/inventory/actions";

const CATEGORIES = ["Banarsi", "Georgette", "Chiffon", "Lawn", "Silk", "Net", "Organza", "Other"];

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string | null;
  cost_price: number;
  retail_price: number;
  stock: number;
  low_stock_threshold: number;
  description: string | null;
}

interface ProductFormProps {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  product?: Product;
  onSuccess: () => void;
}

export function ProductForm({ action, product, onSuccess }: ProductFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  useEffect(() => {
    if (state.success) onSuccess();
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Name *</Label>
          <Input id="name" name="name" defaultValue={product?.name} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sku">SKU *</Label>
          <Input id="sku" name="sku" defaultValue={product?.sku} required />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category">Category</Label>
        <Select name="category" defaultValue={product?.category ?? undefined}>
          <SelectTrigger id="category">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="cost_price">Cost Price (PKR)</Label>
          <Input
            id="cost_price" name="cost_price" type="number" min="0" step="1"
            defaultValue={product ? product.cost_price / 100 : ""}
            placeholder="0"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="retail_price">Retail Price (PKR)</Label>
          <Input
            id="retail_price" name="retail_price" type="number" min="0" step="1"
            defaultValue={product ? product.retail_price / 100 : ""}
            placeholder="0"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="stock">Opening Stock</Label>
          <Input
            id="stock" name="stock" type="number" min="0" step="1"
            defaultValue={product?.stock ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="low_stock_threshold">Low Stock Alert At</Label>
          <Input
            id="low_stock_threshold" name="low_stock_threshold" type="number" min="0" step="1"
            defaultValue={product?.low_stock_threshold ?? 5}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={2} defaultValue={product?.description ?? ""} />
      </div>

      <Button type="submit" disabled={pending} className="w-full bg-[#7F6440] hover:bg-[#6b5436] text-white">
        {pending ? "Saving…" : product ? "Save Changes" : "Add Product"}
      </Button>
    </form>
  );
}
