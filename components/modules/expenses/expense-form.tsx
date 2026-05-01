"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { ExpenseFormState } from "@/app/(dashboard)/expenses/actions";

const CATEGORIES = [
  "Fabric & Materials",
  "Packaging",
  "Courier & Shipping",
  "Marketing & Ads",
  "Utilities",
  "Rent",
  "Salaries",
  "Equipment",
  "Photography",
  "Software & Tools",
  "Other",
];

interface Supplier { id: string; name: string }

interface Expense {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string | null;
  vendor_id: string | null;
}

interface Props {
  action: (prev: ExpenseFormState, formData: FormData) => Promise<ExpenseFormState>;
  expense?: Expense;
  suppliers: Supplier[];
  onSuccess: () => void;
}

export function ExpenseForm({ action, expense, suppliers, onSuccess }: Props) {
  const [state, formAction, isPending] = useActionState<ExpenseFormState, FormData>(
    async (prev, formData) => {
      const result = await action(prev, formData);
      if (!result.error) onSuccess();
      return result;
    },
    {}
  );

  // Convert paisa back to PKR for display
  const defaultAmount = expense ? (expense.amount / 100).toFixed(2) : "";
  // Default date to today if creating
  const today = new Date().toISOString().split("T")[0];

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1">Amount (PKR) *</label>
          <input
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={defaultAmount}
            placeholder="0.00"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Date *</label>
          <input
            name="date"
            type="date"
            defaultValue={expense?.date ?? today}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
            required
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium block mb-1">Category *</label>
        <select
          name="category"
          defaultValue={expense?.category ?? ""}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          required
        >
          <option value="" disabled>Select category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium block mb-1">Vendor / Supplier</label>
        <select
          name="vendor_id"
          defaultValue={expense?.vendor_id ?? ""}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30"
        >
          <option value="">No vendor</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium block mb-1">Description</label>
        <textarea
          name="description"
          defaultValue={expense?.description ?? ""}
          rows={3}
          placeholder="What was this expense for?"
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30 resize-none"
        />
      </div>

      {state.error && (
        <p className="text-sm text-red-500">{state.error}</p>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-[#7F6440] hover:bg-[#6b5436] text-white"
      >
        {isPending ? "Saving…" : expense ? "Update Expense" : "Add Expense"}
      </Button>
    </form>
  );
}
