"use client";

import { useState, useTransition } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CampaignForm } from "./campaign-form";
import { toggleCampaign, updateCampaign } from "@/app/(dashboard)/pricing/actions";
import { formatPKR, formatDate } from "@/lib/utils";
import { Pencil, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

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

export function CampaignRow({ campaign }: { campaign: Campaign }) {
  const [editOpen, setEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);

  function handleToggle() {
    startTransition(async () => {
      await toggleCampaign(campaign.id, !campaign.is_active);
    });
  }

  function copyCode() {
    if (!campaign.code) return;
    navigator.clipboard.writeText(campaign.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const now = new Date();
  const isExpired = campaign.ends_at ? new Date(campaign.ends_at) < now : false;
  const isScheduled = campaign.starts_at ? new Date(campaign.starts_at) > now : false;

  const statusLabel = !campaign.is_active
    ? { text: "Inactive", cls: "bg-gray-100 text-gray-500 border-gray-200" }
    : isExpired
    ? { text: "Expired", cls: "bg-red-50 text-red-500 border-red-200" }
    : isScheduled
    ? { text: "Scheduled", cls: "bg-blue-50 text-blue-600 border-blue-200" }
    : { text: "Active", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };

  const discountLabel =
    campaign.discount_type === "percentage"
      ? `${campaign.discount_value}% off`
      : `${formatPKR(campaign.discount_value)} off`;

  return (
    <>
      <tr className="hover:bg-muted/30 transition-colors">
        <td className="py-3 pr-4">
          <p className="font-medium">{campaign.name}</p>
          {campaign.code && (
            <button
              onClick={copyCode}
              className="flex items-center gap-1 mt-0.5 text-xs font-mono text-[#7F6440] hover:text-[#6b5436] transition-colors"
            >
              <span className="rounded bg-[#7F6440]/10 px-1.5 py-0.5">{campaign.code}</span>
              <Copy className="h-3 w-3" />
              {copied && <span className="text-emerald-600">Copied!</span>}
            </button>
          )}
        </td>

        <td className="py-3 pr-4">
          <span className="font-medium">{discountLabel}</span>
          {campaign.max_discount && (
            <p className="text-xs text-muted-foreground">
              Max {formatPKR(campaign.max_discount)}
            </p>
          )}
        </td>

        <td className="py-3 pr-4 text-sm text-muted-foreground">
          {campaign.min_order_amount ? formatPKR(campaign.min_order_amount) : "—"}
        </td>

        <td className="py-3 pr-4 text-sm text-muted-foreground">
          {campaign.starts_at ? formatDate(campaign.starts_at) : "—"}
        </td>

        <td className="py-3 pr-4 text-sm text-muted-foreground">
          {campaign.ends_at ? formatDate(campaign.ends_at) : "Never"}
        </td>

        <td className="py-3 pr-4">
          <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", statusLabel.cls)}>
            {statusLabel.text}
          </span>
        </td>

        <td className="py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditOpen(true)}
              className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleToggle}
              disabled={isPending}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors disabled:opacity-50",
                campaign.is_active
                  ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              )}
            >
              {isPending ? "…" : campaign.is_active ? "Deactivate" : "Activate"}
            </button>
          </div>
        </td>
      </tr>

      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>Edit Campaign</SheetTitle></SheetHeader>
          <div className="mt-6">
            <CampaignForm
              action={updateCampaign.bind(null, campaign.id)}
              campaign={campaign}
              onSuccess={() => setEditOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
