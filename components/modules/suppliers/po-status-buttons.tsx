"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { updatePOStatus } from "@/app/(dashboard)/suppliers/actions";
import { ChevronRight, X } from "lucide-react";

type POStatus = "draft" | "sent" | "confirmed" | "received" | "cancelled";

const NEXT: Partial<Record<POStatus, POStatus>> = {
  draft:     "sent",
  sent:      "confirmed",
  confirmed: "received",
};

const NEXT_LABELS: Partial<Record<POStatus, string>> = {
  draft:     "Mark Sent",
  sent:      "Mark Confirmed",
  confirmed: "Mark Received",
};

export function POStatusButtons({ poId, supplierId, status }: {
  poId: string;
  supplierId: string;
  status: POStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const next = NEXT[status];

  if (status === "received" || status === "cancelled") return null;

  function advance() {
    if (!next) return;
    startTransition(async () => { await updatePOStatus(poId, supplierId, next); });
  }

  function cancel() {
    startTransition(async () => { await updatePOStatus(poId, supplierId, "cancelled"); });
  }

  return (
    <div className="flex gap-2">
      {next && (
        <Button size="sm" onClick={advance} disabled={isPending}
          className="bg-[#2B4A6B] hover:bg-[#243f5c] text-white gap-1.5 h-7 text-xs">
          <ChevronRight className="h-3 w-3" />
          {isPending ? "Updating…" : NEXT_LABELS[status]}
        </Button>
      )}
      <Button size="sm" variant="outline" onClick={cancel} disabled={isPending}
        className="gap-1.5 h-7 text-xs border-red-200 text-red-600 hover:bg-red-50">
        <X className="h-3 w-3" /> Cancel PO
      </Button>
    </div>
  );
}
