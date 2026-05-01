"use client";

import { useState, useTransition } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ExpenseForm } from "./expense-form";
import { updateExpense, deleteExpense } from "@/app/(dashboard)/expenses/actions";
import { formatPKR, formatDate } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";

interface Supplier { id: string; name: string }

interface Expense {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string | null;
  vendor_id: string | null;
  suppliers: { name: string } | { name: string }[] | null;
}

export function ExpenseRow({ expense, suppliers }: { expense: Expense; suppliers: Supplier[] }) {
  const [editOpen, setEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const vendorName = expense.suppliers
    ? Array.isArray(expense.suppliers)
      ? expense.suppliers[0]?.name
      : expense.suppliers.name
    : null;

  function handleDelete() {
    if (!confirm("Delete this expense?")) return;
    startTransition(async () => { await deleteExpense(expense.id); });
  }

  return (
    <>
      <tr className="hover:bg-muted/30 transition-colors">
        <td className="py-3 pr-4 text-muted-foreground">{formatDate(expense.date)}</td>
        <td className="py-3 pr-4">
          <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
            {expense.category}
          </span>
        </td>
        <td className="py-3 pr-4 text-muted-foreground text-sm max-w-[200px] truncate">
          {expense.description ?? "—"}
        </td>
        <td className="py-3 pr-4 text-muted-foreground">{vendorName ?? "—"}</td>
        <td className="py-3 pr-4 font-semibold">{formatPKR(expense.amount)}</td>
        <td className="py-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setEditOpen(true)}
              className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="rounded p-1 text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </td>
      </tr>

      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>Edit Expense</SheetTitle></SheetHeader>
          <div className="mt-6">
            <ExpenseForm
              action={updateExpense.bind(null, expense.id)}
              expense={expense}
              suppliers={suppliers}
              onSuccess={() => setEditOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
