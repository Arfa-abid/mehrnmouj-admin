"use client";

import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createPO, type FormState } from "@/app/(dashboard)/suppliers/actions";
import { formatPKR } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface Product { id: string; name: string; sku: string; cost_price: number }
interface LineItem { product_id: string; name: string; qty: number; unit_price: number }

export function POForm({ supplierId, products, onSuccess }: {
  supplierId: string;
  products: Product[];
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState(createPO, {} as FormState);
  const [items, setItems] = useState<LineItem[]>([{ product_id: "", name: "", qty: 1, unit_price: 0 }]);

  useEffect(() => { if (state.success) onSuccess(); }, [state.success, onSuccess]);

  const total = items.reduce((s, i) => s + i.qty * i.unit_price, 0);

  function setProduct(idx: number, productId: string) {
    const p = products.find((p) => p.id === productId);
    if (!p) return;
    setItems((prev) => prev.map((item, i) =>
      i === idx ? { ...item, product_id: productId, name: p.name, unit_price: p.cost_price } : item
    ));
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="supplier_id" value={supplierId} />
      <input type="hidden" name="items" value={JSON.stringify(items)} />

      {state.error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{state.error}</div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Items *</Label>
          <Button type="button" variant="outline" size="sm" className="h-7 text-xs gap-1"
            onClick={() => setItems((p) => [...p, { product_id: "", name: "", qty: 1, unit_price: 0 }])}>
            <Plus className="h-3 w-3" /> Add item
          </Button>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-end">
            <div>
              {idx === 0 && <span className="text-xs text-muted-foreground block mb-1">Product</span>}
              <Select value={item.product_id} onValueChange={(v) => setProduct(idx, v ?? "")}>
                <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name} ({p.sku})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-20">
              {idx === 0 && <span className="text-xs text-muted-foreground block mb-1">Qty</span>}
              <Input type="number" min="1" value={item.qty}
                onChange={(e) => setItems((p) => p.map((it, i) => i === idx ? { ...it, qty: parseInt(e.target.value) || 1 } : it))} />
            </div>
            <div className="w-32">
              {idx === 0 && <span className="text-xs text-muted-foreground block mb-1">Cost (PKR)</span>}
              <Input type="number" min="0" value={item.unit_price / 100}
                onChange={(e) => setItems((p) => p.map((it, i) => i === idx ? { ...it, unit_price: Math.round(parseFloat(e.target.value || "0") * 100) } : it))} />
            </div>
            <div>
              {idx === 0 && <span className="text-xs block mb-1">&nbsp;</span>}
              <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-red-600"
                disabled={items.length === 1}
                onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-lg bg-muted/30 border border-border px-4 py-3 text-sm">
        <span className="text-muted-foreground">Total</span>
        <span className="font-semibold text-[#7F6440]">{formatPKR(total)}</span>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="due_date">Expected Delivery</Label>
        <Input id="due_date" name="due_date" type="date" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={2} />
      </div>

      <Button type="submit" disabled={pending || items.some((i) => !i.product_id)} className="w-full bg-[#7F6440] hover:bg-[#6b5436] text-white">
        {pending ? "Creating…" : "Create Purchase Order"}
      </Button>
    </form>
  );
}
