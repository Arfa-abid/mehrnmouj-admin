"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FormState } from "@/app/(dashboard)/suppliers/actions";
import { Star } from "lucide-react";

const CATEGORIES = ["Fabric", "Embroidery", "Dyeing", "Packaging", "Accessories", "Other"];
const PAYMENT_TERMS = ["Advance", "Net 15", "Net 30", "Net 45", "Net 60", "COD"];

interface Supplier {
  id: string;
  name: string;
  category: string | null;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  payment_terms: string | null;
  rating: number | null;
  notes: string | null;
}

interface SupplierFormProps {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  supplier?: Supplier;
  onSuccess: () => void;
}

export function SupplierForm({ action, supplier, onSuccess }: SupplierFormProps) {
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
          <Input id="name" name="name" defaultValue={supplier?.name} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <Select name="category" defaultValue={supplier?.category ?? undefined}>
            <SelectTrigger id="category"><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="contact_name">Contact Person</Label>
          <Input id="contact_name" name="contact_name" defaultValue={supplier?.contact_name ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" defaultValue={supplier?.phone ?? ""} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={supplier?.email ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="payment_terms">Payment Terms</Label>
          <Select name="payment_terms" defaultValue={supplier?.payment_terms ?? undefined}>
            <SelectTrigger id="payment_terms"><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              {PAYMENT_TERMS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Rating</Label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="flex items-center gap-1 cursor-pointer">
              <input type="radio" name="rating" value={n} defaultChecked={supplier?.rating === n} className="sr-only" />
              <Star className={`h-5 w-5 ${(supplier?.rating ?? 0) >= n ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
            </label>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Click a star to set rating</p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={2} defaultValue={supplier?.notes ?? ""} />
      </div>

      <Button type="submit" disabled={pending} className="w-full bg-[#7F6440] hover:bg-[#6b5436] text-white">
        {pending ? "Saving…" : supplier ? "Save Changes" : "Add Supplier"}
      </Button>
    </form>
  );
}
