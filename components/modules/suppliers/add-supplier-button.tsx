"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { SupplierForm } from "./supplier-form";
import { createSupplier } from "@/app/(dashboard)/suppliers/actions";

export function AddSupplierButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="bg-[#7F6440] hover:bg-[#6b5436] text-white gap-1.5">
        <Plus className="h-4 w-4" /> Add Supplier
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>Add Supplier</SheetTitle></SheetHeader>
          <div className="mt-6">
            <SupplierForm action={createSupplier} onSuccess={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
