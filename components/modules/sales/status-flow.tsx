"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { updateSaleStatus } from "@/app/(dashboard)/sales/actions";
import { DispatchModal } from "@/components/modules/orders/dispatch-modal";
import { cn } from "@/lib/utils";
import { ChevronRight, RotateCcw } from "lucide-react";

type SaleStatus = "pending" | "confirmed" | "dispatched" | "delivered" | "returned";

const STEPS: SaleStatus[] = ["pending", "confirmed", "dispatched", "delivered"];

const NEXT_SIMPLE: Partial<Record<SaleStatus, SaleStatus>> = {
  pending:    "confirmed",
  dispatched: "delivered",
};

const LABELS: Record<SaleStatus, string> = {
  pending:    "Pending",
  confirmed:  "Confirmed",
  dispatched: "Dispatched",
  delivered:  "Delivered",
  returned:   "Returned",
};

const STEP_COLORS: Record<SaleStatus, string> = {
  pending:    "bg-yellow-100 text-yellow-800 border-yellow-300",
  confirmed:  "bg-blue-100 text-blue-800 border-blue-300",
  dispatched: "bg-purple-100 text-purple-800 border-purple-300",
  delivered:  "bg-emerald-100 text-emerald-800 border-emerald-300",
  returned:   "bg-red-100 text-red-800 border-red-300",
};

export function StatusFlow({
  saleId,
  orderNumber,
  status,
}: {
  saleId: string;
  orderNumber: string;
  status: SaleStatus;
}) {
  const [isPending, startTransition] = useTransition();

  function advance(next: SaleStatus) {
    startTransition(async () => { await updateSaleStatus(saleId, next); });
  }

  const nextSimple = NEXT_SIMPLE[status];

  return (
    <div className="space-y-4">
      {/* Step tracker */}
      <div className="flex items-center gap-1 flex-wrap">
        {STEPS.map((step, i) => {
          const stepIndex = STEPS.indexOf(status === "returned" ? "delivered" : status);
          const done = i <= stepIndex;
          const active = step === status;
          return (
            <div key={step} className="flex items-center gap-1">
              <div className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors",
                active ? STEP_COLORS[status] :
                done ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                "bg-muted text-muted-foreground border-border"
              )}>
                {done && !active && <span>✓</span>}
                {LABELS[step]}
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
              )}
            </div>
          );
        })}
        {status === "returned" && (
          <span className={cn("rounded-full px-3 py-1 text-xs font-medium border ml-2", STEP_COLORS.returned)}>
            Returned
          </span>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 flex-wrap">
        {/* Pending → Confirmed */}
        {nextSimple && (
          <Button
            onClick={() => advance(nextSimple)}
            disabled={isPending}
            className="bg-[#2B4A6B] hover:bg-[#243f5c] text-white gap-1.5"
          >
            <ChevronRight className="h-4 w-4" />
            {isPending ? "Updating…" : `Mark as ${LABELS[nextSimple]}`}
          </Button>
        )}

        {/* Confirmed → Dispatched uses dispatch modal */}
        {status === "confirmed" && (
          <DispatchModal orderId={saleId} orderNumber={orderNumber} />
        )}

        {/* Delivered → Returned */}
        {status === "delivered" && (
          <Button
            variant="outline"
            onClick={() => advance("returned")}
            disabled={isPending}
            className="gap-1.5 border-red-200 text-red-600 hover:bg-red-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Mark Returned
          </Button>
        )}
      </div>
    </div>
  );
}
