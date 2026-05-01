"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ExpenseForm } from "./expense-form";
import { createExpense } from "@/app/(dashboard)/expenses/actions";

interface Supplier { id: string; name: string }

export function AddExpenseButton({ suppliers }: { suppliers: Supplier[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="bg-[#7F6440] hover:bg-[#6b5436] text-white gap-1.5">
        <Plus className="h-4 w-4" /> Add Expense
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>Add Expense</SheetTitle></SheetHeader>
          <div className="mt-6">
            <ExpenseForm action={createExpense} suppliers={suppliers} onSuccess={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
