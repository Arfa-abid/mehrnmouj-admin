"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CustomerForm } from "./customer-form";
import { createCustomer } from "@/app/(dashboard)/customers/actions";

export function AddCustomerButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="bg-[#7F6440] hover:bg-[#6b5436] text-white gap-1.5">
        <Plus className="h-4 w-4" /> Add Customer
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>Add Customer</SheetTitle></SheetHeader>
          <div className="mt-6">
            <CustomerForm action={createCustomer} onSuccess={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
