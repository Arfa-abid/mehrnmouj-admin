"use client";

import { useTransition } from "react";
import { CheckCircle, PackageCheck } from "lucide-react";
import { confirmOrder, markDelivered } from "@/app/(dashboard)/orders/actions";
import { DispatchModal } from "./dispatch-modal";

interface Props {
  orderId: string;
  orderNumber: string;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "returned";
}

export function OrderActionButtons({ orderId, orderNumber, status }: Props) {
  const [isPending, startTransition] = useTransition();

  if (status === "delivered" || status === "returned") return null;

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {status === "pending" && (
        <button
          disabled={isPending}
          onClick={() => startTransition(async () => { await confirmOrder(orderId); })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors disabled:opacity-50"
        >
          <CheckCircle className="h-3 w-3" />
          {isPending ? "Confirming…" : "Confirm"}
        </button>
      )}

      {status === "confirmed" && (
        <DispatchModal orderId={orderId} orderNumber={orderNumber} />
      )}

      {status === "dispatched" && (
        <button
          disabled={isPending}
          onClick={() => startTransition(async () => { await markDelivered(orderId); })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700 hover:bg-purple-100 transition-colors disabled:opacity-50"
        >
          <PackageCheck className="h-3 w-3" />
          {isPending ? "Updating…" : "Mark Delivered"}
        </button>
      )}
    </div>
  );
}
