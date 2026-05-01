"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { dispatchOrder, DispatchState } from "@/app/(dashboard)/orders/actions";
import { Truck } from "lucide-react";

interface Props {
  orderId: string;
  orderNumber: string;
}

export function DispatchModal({ orderId, orderNumber }: Props) {
  const [open, setOpen] = useState(false);
  const [state, action, isPending] = useActionState<DispatchState, FormData>(
    async (prev, formData) => {
      const result = await dispatchOrder(prev, formData);
      if (result.success) setOpen(false);
      return result;
    },
    {}
  );

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2B4A6B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#243f5c] transition-colors"
      >
        <Truck className="h-3 w-3" /> Dispatch
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <h3 className="font-semibold text-base mb-1">Dispatch Order</h3>
        <p className="text-sm text-muted-foreground mb-4">{orderNumber}</p>

        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={orderId} />

          <div>
            <label className="text-sm font-medium block mb-1">Courier *</label>
            <input
              name="courier"
              placeholder="e.g. TCS, Leopards, Trax"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#2B4A6B]/30"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Tracking Number</label>
            <input
              name="tracking_number"
              placeholder="Optional"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#2B4A6B]/30"
            />
          </div>

          {state.error && (
            <p className="text-sm text-red-500">{state.error}</p>
          )}

          <div className="flex gap-2 pt-1">
            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#2B4A6B] hover:bg-[#243f5c] text-white flex-1"
            >
              {isPending ? "Dispatching…" : "Confirm Dispatch"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
