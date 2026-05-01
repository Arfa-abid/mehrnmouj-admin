"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CampaignForm } from "./campaign-form";
import { createCampaign } from "@/app/(dashboard)/pricing/actions";

export function AddCampaignButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="bg-[#7F6440] hover:bg-[#6b5436] text-white gap-1.5">
        <Plus className="h-4 w-4" /> New Campaign
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>New Discount Campaign</SheetTitle></SheetHeader>
          <div className="mt-6">
            <CampaignForm action={createCampaign} onSuccess={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
