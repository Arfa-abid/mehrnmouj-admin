"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { CampaignFormState } from "@/app/(dashboard)/pricing/actions";

interface Campaign {
  id: string;
  name: string;
  code: string | null;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  max_discount: number | null;
  min_order_amount: number | null;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

interface Props {
  action: (prev: CampaignFormState, formData: FormData) => Promise<CampaignFormState>;
  campaign?: Campaign;
  onSuccess: () => void;
}

export function CampaignForm({ action, campaign, onSuccess }: Props) {
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    campaign?.discount_type ?? "percentage"
  );

  const [state, formAction, isPending] = useActionState<CampaignFormState, FormData>(
    async (prev, formData) => {
      const result = await action(prev, formData);
      if (!result.error) onSuccess();
      return result;
    },
    {}
  );

  // Convert stored values back to display values
  const displayDiscountValue =
    campaign
      ? campaign.discount_type === "fixed"
        ? (campaign.discount_value / 100).toFixed(2)
        : campaign.discount_value.toString()
      : "";

  const displayMaxDiscount = campaign?.max_discount
    ? (campaign.max_discount / 100).toFixed(2)
    : "";

  const displayMinOrder = campaign?.min_order_amount
    ? (campaign.min_order_amount / 100).toFixed(2)
    : "";

  const fmtDate = (iso: string | null) =>
    iso ? iso.slice(0, 16) : ""; // datetime-local format

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="text-sm font-medium block mb-1">Campaign Name *</label>
        <input
          name="name"
          defaultValue={campaign?.name ?? ""}
          placeholder="e.g. Eid Sale 2025"
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          required
        />
      </div>

      <div>
        <label className="text-sm font-medium block mb-1">Promo Code</label>
        <input
          name="code"
          defaultValue={campaign?.code ?? ""}
          placeholder="e.g. EID25 (leave blank for automatic)"
          className="w-full rounded-lg border border-border px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-[#7F6440]/30 uppercase"
        />
        <p className="text-xs text-muted-foreground mt-1">Auto-uppercased. Leave blank for no code.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1">Discount Type *</label>
          <select
            name="discount_type"
            defaultValue={campaign?.discount_type ?? "percentage"}
            onChange={(e) => setDiscountType(e.target.value as "percentage" | "fixed")}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (PKR)</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">
            Discount Value * {discountType === "percentage" ? "(%)" : "(PKR)"}
          </label>
          <input
            name="discount_value"
            type="number"
            step={discountType === "percentage" ? "0.1" : "0.01"}
            min="0.01"
            max={discountType === "percentage" ? "100" : undefined}
            defaultValue={displayDiscountValue}
            placeholder={discountType === "percentage" ? "e.g. 15" : "e.g. 500"}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1">Min Order Amount (PKR)</label>
          <input
            name="min_order_amount"
            type="number"
            step="0.01"
            min="0"
            defaultValue={displayMinOrder}
            placeholder="No minimum"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          />
        </div>

        {discountType === "percentage" && (
          <div>
            <label className="text-sm font-medium block mb-1">Max Discount Cap (PKR)</label>
            <input
              name="max_discount"
              type="number"
              step="0.01"
              min="0"
              defaultValue={displayMaxDiscount}
              placeholder="No cap"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1">Starts At</label>
          <input
            name="starts_at"
            type="datetime-local"
            defaultValue={fmtDate(campaign?.starts_at ?? null)}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Ends At</label>
          <input
            name="ends_at"
            type="datetime-local"
            defaultValue={fmtDate(campaign?.ends_at ?? null)}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          name="is_active"
          id="is_active"
          defaultChecked={campaign?.is_active ?? true}
          className="rounded border-border accent-[#7F6440]"
        />
        <label htmlFor="is_active" className="text-sm font-medium">Active</label>
      </div>

      {state.error && <p className="text-sm text-red-500">{state.error}</p>}

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-[#7F6440] hover:bg-[#6b5436] text-white"
      >
        {isPending ? "Saving…" : campaign ? "Update Campaign" : "Create Campaign"}
      </Button>
    </form>
  );
}
