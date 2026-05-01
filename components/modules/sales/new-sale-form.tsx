"use client";

import { useActionState, useState, useCallback } from "react";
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
import { createSale, type FormState } from "@/app/(dashboard)/sales/actions";
import { formatPKR } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface Product {
  id: string;
  name: string;
  sku: string;
  retail_price: number;
  stock: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string | null;
}

interface LineItem {
  product_id: string;
  name: string;
  qty: number;
  unit_price: number; // paisa
}

const CHANNELS = [
  { value: "instagram_dm", label: "Instagram DM" },
  { value: "whatsapp",     label: "WhatsApp" },
  { value: "website",      label: "Website" },
  { value: "walk_in",      label: "Walk-in" },
  { value: "wholesale",    label: "Wholesale" },
];

export function NewSaleForm({ products, customers }: { products: Product[]; customers: Customer[] }) {
  const [state, formAction, pending] = useActionState(createSale, {} as FormState);
  const [items, setItems] = useState<LineItem[]>([{ product_id: "", name: "", qty: 1, unit_price: 0 }]);
  const [discount, setDiscount] = useState(0);

  const subtotal = items.reduce((s, i) => s + i.qty * i.unit_price, 0);
  const total = Math.max(0, subtotal - discount * 100);

  function addItem() {
    setItems((prev) => [...prev, { product_id: "", name: "", qty: 1, unit_price: 0 }]);
  }

  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  function setProduct(idx: number, productId: string) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    setItems((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, product_id: productId, name: product.name, unit_price: product.retail_price } : item
      )
    );
  }

  function setQty(idx: number, qty: number) {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, qty } : item)));
  }

  function setUnitPrice(idx: number, pkr: number) {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, unit_price: Math.round(pkr * 100) } : item)));
  }

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <input type="hidden" name="discount" value={Math.round(discount * 100)} />

      {state.error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {/* Customer */}
        <div className="space-y-1.5">
          <Label htmlFor="customer_id">Customer</Label>
          <Select name="customer_id">
            <SelectTrigger id="customer_id">
              <SelectValue placeholder="Walk-in / no customer" />
            </SelectTrigger>
            <SelectContent>
              {customers.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}{c.phone ? ` · ${c.phone}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Channel */}
        <div className="space-y-1.5">
          <Label htmlFor="channel">Channel *</Label>
          <Select name="channel" required>
            <SelectTrigger id="channel">
              <SelectValue placeholder="Select channel" />
            </SelectTrigger>
            <SelectContent>
              {CHANNELS.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Line items */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Items *</Label>
          <Button type="button" variant="outline" size="sm" onClick={addItem} className="gap-1.5 h-7 text-xs">
            <Plus className="h-3 w-3" /> Add item
          </Button>
        </div>

        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-end">
              <div>
                {idx === 0 && <span className="text-xs text-muted-foreground block mb-1">Product</span>}
                <Select value={item.product_id} onValueChange={(v) => setProduct(idx, v ?? "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} ({p.sku}) · {p.stock} left
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-20">
                {idx === 0 && <span className="text-xs text-muted-foreground block mb-1">Qty</span>}
                <Input
                  type="number" min="1" value={item.qty}
                  onChange={(e) => setQty(idx, parseInt(e.target.value) || 1)}
                />
              </div>
              <div className="w-32">
                {idx === 0 && <span className="text-xs text-muted-foreground block mb-1">Unit Price (PKR)</span>}
                <Input
                  type="number" min="0" step="1"
                  value={item.unit_price / 100}
                  onChange={(e) => setUnitPrice(idx, parseFloat(e.target.value ?? "0") || 0)}
                />
              </div>
              <div>
                {idx === 0 && <span className="text-xs text-muted-foreground block mb-1">&nbsp;</span>}
                <Button
                  type="button" variant="ghost" size="icon"
                  onClick={() => removeItem(idx)}
                  disabled={items.length === 1}
                  className="h-9 w-9 text-muted-foreground hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Discount & totals */}
      <div className="rounded-lg bg-muted/30 border border-border p-4 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium">{formatPKR(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Discount (PKR)</span>
          <Input
            type="number" min="0" step="1"
            value={discount}
            onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
            className="w-32 h-7 text-right"
          />
        </div>
        <div className="flex items-center justify-between text-sm font-semibold border-t border-border pt-2">
          <span>Total</span>
          <span className="text-[#7F6440] text-base">{formatPKR(total)}</span>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={2} placeholder="Delivery address, special instructions…" />
      </div>

      <Button
        type="submit"
        disabled={pending || items.some((i) => !i.product_id)}
        className="w-full bg-[#7F6440] hover:bg-[#6b5436] text-white"
      >
        {pending ? "Creating order…" : "Create Order"}
      </Button>
    </form>
  );
}
