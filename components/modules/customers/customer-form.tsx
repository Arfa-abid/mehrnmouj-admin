"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FormState } from "@/app/(dashboard)/customers/actions";

interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  tier: string;
  notes: string | null;
}

interface CustomerFormProps {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  customer?: Customer;
  onSuccess: () => void;
}

export function CustomerForm({ action, customer, onSuccess }: CustomerFormProps) {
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

      <div className="space-y-1.5">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" name="name" defaultValue={customer?.name} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" defaultValue={customer?.phone ?? ""} placeholder="+92 300 0000000" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={customer?.email ?? ""} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tier">Tier</Label>
        <Select name="tier" defaultValue={customer?.tier ?? "regular"}>
          <SelectTrigger id="tier">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="regular">Regular</SelectItem>
            <SelectItem value="vip">VIP (spend &gt; PKR 50,000)</SelectItem>
            <SelectItem value="wholesale">Wholesale</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={2} defaultValue={customer?.notes ?? ""} placeholder="Preferences, delivery address…" />
      </div>

      <Button type="submit" disabled={pending} className="w-full bg-[#7F6440] hover:bg-[#6b5436] text-white">
        {pending ? "Saving…" : customer ? "Save Changes" : "Add Customer"}
      </Button>
    </form>
  );
}
