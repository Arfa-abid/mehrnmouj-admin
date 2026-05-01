"use client";

import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adjustStock, type FormState } from "@/app/(dashboard)/inventory/actions";

interface Product {
  id: string;
  name: string;
  stock: number;
}

interface StockAdjustModalProps {
  product: Product | null;
  onClose: () => void;
}

export function StockAdjustModal({ product, onClose }: StockAdjustModalProps) {
  const [state, formAction, pending] = useActionState(adjustStock, {} as FormState);

  useEffect(() => {
    if (state.success) onClose();
  }, [state.success, onClose]);

  return (
    <Dialog open={!!product} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Adjust Stock — {product?.name}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4 mt-2">
          <input type="hidden" name="product_id" value={product?.id ?? ""} />

          {state.error && (
            <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {state.error}
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            Current stock: <span className="font-semibold text-foreground">{product?.stock ?? 0}</span>
          </p>

          <div className="space-y-1.5">
            <Label htmlFor="quantity_change">Quantity Change</Label>
            <Input
              id="quantity_change" name="quantity_change" type="number"
              placeholder="+10 or -3" required
            />
            <p className="text-xs text-muted-foreground">Use negative to reduce stock</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reason">Reason *</Label>
            <Select name="reason" required>
              <SelectTrigger id="reason">
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">Manual adjustment</SelectItem>
                <SelectItem value="purchase">New stock received</SelectItem>
                <SelectItem value="return">Customer return</SelectItem>
                <SelectItem value="damage">Damaged / lost</SelectItem>
                <SelectItem value="sale">Manual sale entry</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} placeholder="Optional note" />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} className="flex-1 bg-[#7F6440] hover:bg-[#6b5436] text-white">
              {pending ? "Saving…" : "Apply"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
