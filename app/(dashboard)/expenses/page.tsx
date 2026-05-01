import { createClient } from "@/lib/supabase/server";
import { formatPKR } from "@/lib/utils";
import { AddExpenseButton } from "@/components/modules/expenses/add-expense-button";
import { ExpenseRow } from "@/components/modules/expenses/expense-row";
import { Receipt, TrendingDown } from "lucide-react";

export const revalidate = 0;

interface SearchParams {
  category?: string;
  from?: string;
  to?: string;
}

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { category, from, to } = await searchParams;
  const supabase = await createClient();

  // Fetch suppliers for form dropdowns
  const { data: suppliers } = await supabase
    .from("suppliers")
    .select("id, name")
    .order("name");

  // Build query
  let query = supabase
    .from("expenses")
    .select("id, amount, category, date, description, vendor_id, suppliers(name)")
    .order("date", { ascending: false });

  if (category) query = query.eq("category", category);
  if (from) query = query.gte("date", from);
  if (to) query = query.lte("date", to);

  const { data: expenses } = await query;

  // Category breakdown for summary
  const { data: allExpenses } = await supabase
    .from("expenses")
    .select("amount, category, date");

  // Total this month
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const thisMonthTotal = (allExpenses ?? [])
    .filter((e) => e.date >= monthStart)
    .reduce((s, e) => s + e.amount, 0);

  const allTimeTotal = (allExpenses ?? []).reduce((s, e) => s + e.amount, 0);

  // Category breakdown
  const byCat = (allExpenses ?? []).reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});
  const topCategories = Object.entries(byCat)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Unique categories for filter
  const uniqueCategories = [...new Set((allExpenses ?? []).map((e) => e.category))].sort();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Expenses</h2>
          <p className="text-sm text-muted-foreground">{expenses?.length ?? 0} records</p>
        </div>
        <AddExpenseButton suppliers={suppliers ?? []} />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm text-muted-foreground">This Month</p>
            <TrendingDown className="h-4 w-4 text-red-400" />
          </div>
          <p className="text-2xl font-bold">{formatPKR(thisMonthTotal)}</p>
        </div>

        <div className="bg-white rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm text-muted-foreground">All Time</p>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-bold">{formatPKR(allTimeTotal)}</p>
        </div>

        <div className="bg-white rounded-xl border border-border p-5">
          <p className="text-sm text-muted-foreground mb-2">Top Categories</p>
          <div className="space-y-1">
            {topCategories.length === 0 ? (
              <p className="text-xs text-muted-foreground">No data</p>
            ) : (
              topCategories.map(([cat, amt]) => (
                <div key={cat} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground truncate mr-2">{cat}</span>
                  <span className="font-medium shrink-0">{formatPKR(amt)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-border p-4">
        <form className="flex flex-wrap gap-3">
          <select
            name="category"
            defaultValue={category ?? ""}
            className="rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          >
            <option value="">All categories</option>
            {uniqueCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">From</label>
            <input
              name="from"
              type="date"
              defaultValue={from ?? ""}
              className="rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">To</label>
            <input
              name="to"
              type="date"
              defaultValue={to ?? ""}
              className="rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#2B4A6B] px-4 py-2 text-sm font-medium text-white hover:bg-[#243f5c] transition-colors"
          >
            Filter
          </button>

          {(category || from || to) && (
            <a
              href="/expenses"
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-colors"
            >
              Clear
            </a>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border p-5">
        {!expenses?.length ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Receipt className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">No expenses found.</p>
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Date", "Category", "Description", "Vendor", "Amount", ""].map((h) => (
                    <th key={h} className="pb-3 text-left font-medium text-muted-foreground pr-4 last:pr-0">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {expenses.map((exp) => (
                  <ExpenseRow
                    key={exp.id}
                    expense={exp as Parameters<typeof ExpenseRow>[0]["expense"]}
                    suppliers={suppliers ?? []}
                  />
                ))}
              </tbody>
            </table>

            {/* Filtered total */}
            <div className="mt-4 pt-4 border-t border-border flex justify-end">
              <div className="text-sm">
                <span className="text-muted-foreground mr-3">
                  {category || from || to ? "Filtered total" : "Showing total"}
                </span>
                <span className="font-bold text-base">
                  {formatPKR((expenses ?? []).reduce((s, e) => s + e.amount, 0))}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
