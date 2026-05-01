import { createClient } from "@/lib/supabase/server";
import { formatPKR } from "@/lib/utils";
import { PLBarChart } from "@/components/modules/profit-loss/pl-bar-chart";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export const revalidate = 0;

interface SearchParams { year?: string }

type LineItem = { product_id: string; name: string; qty: number; unit_price: number };

function getMonthKey(dateStr: string) { return dateStr.slice(0, 7); }

function monthLabel(key: string) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1).toLocaleString("en-PK", { month: "short" });
}

function pct(value: number, base: number) {
  if (base === 0) return null;
  return Math.round((value / base) * 100);
}

function delta(curr: number, prev: number) {
  if (prev === 0) return null;
  return Math.round(((curr - prev) / prev) * 100);
}

export default async function ProfitLossPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { year } = await searchParams;
  const supabase = await createClient();

  const now = new Date();
  const selectedYear = year ? parseInt(year) : now.getFullYear();
  const yearStart = `${selectedYear}-01-01`;
  const yearEnd   = `${selectedYear}-12-31`;

  const [{ data: sales }, { data: expenses }, { data: products }] = await Promise.all([
    supabase
      .from("sales")
      .select("id, total, subtotal, status, items, created_at")
      .gte("created_at", yearStart)
      .lte("created_at", yearEnd + "T23:59:59Z"),
    supabase
      .from("expenses")
      .select("amount, category, date")
      .gte("date", yearStart)
      .lte("date", yearEnd),
    supabase
      .from("products")
      .select("id, cost_price"),
  ]);

  // Build cost price lookup
  const costMap: Record<string, number> = {};
  for (const p of products ?? []) costMap[p.id] = p.cost_price;

  // Calculate COGS from delivered/dispatched sales items
  function calcCOGS(sale: { items: unknown }): number {
    const items = sale.items as LineItem[];
    return items.reduce((sum, item) => sum + item.qty * (costMap[item.product_id] ?? 0), 0);
  }

  const deliveredSales = (sales ?? []).filter(
    (s) => s.status === "delivered" || s.status === "dispatched"
  );

  // Build 12 monthly buckets
  const months = Array.from({ length: 12 }, (_, i) => {
    const m = String(i + 1).padStart(2, "0");
    return `${selectedYear}-${m}`;
  });

  const monthlyRows = months.map((mk) => {
    const monthSales  = deliveredSales.filter((s) => getMonthKey(s.created_at) === mk);
    const monthExp    = (expenses ?? []).filter((e) => getMonthKey(e.date) === mk);

    const revenue     = monthSales.reduce((a, s) => a + s.total, 0);
    const cogs        = monthSales.reduce((a, s) => a + calcCOGS(s), 0);
    const grossProfit = revenue - cogs;
    const opExpenses  = monthExp.reduce((a, e) => a + e.amount, 0);
    const netProfit   = grossProfit - opExpenses;

    return {
      month: monthLabel(mk),
      key: mk,
      revenue,
      cogs,
      grossProfit,
      expenses: opExpenses,
      netProfit,
      grossMargin: pct(grossProfit, revenue),
      netMargin:   pct(netProfit, revenue),
    };
  });

  // Year totals
  const totals = monthlyRows.reduce(
    (acc, r) => ({
      revenue:     acc.revenue     + r.revenue,
      cogs:        acc.cogs        + r.cogs,
      grossProfit: acc.grossProfit + r.grossProfit,
      expenses:    acc.expenses    + r.expenses,
      netProfit:   acc.netProfit   + r.netProfit,
    }),
    { revenue: 0, cogs: 0, grossProfit: 0, expenses: 0, netProfit: 0 }
  );

  // Current vs previous month
  const currMo = now.getMonth(); // 0-indexed
  const curr = monthlyRows[currMo];
  const prev = currMo > 0 ? monthlyRows[currMo - 1] : null;

  const revenueΔ = prev ? delta(curr.revenue, prev.revenue) : null;
  const profitΔ  = prev ? delta(curr.netProfit, prev.netProfit) : null;

  // Available years for selector (from first sale date)
  const { data: firstSale } = await supabase
    .from("sales")
    .select("created_at")
    .order("created_at", { ascending: true })
    .limit(1)
    .single();

  const firstYear = firstSale
    ? new Date(firstSale.created_at).getFullYear()
    : now.getFullYear();
  const yearOptions = Array.from(
    { length: now.getFullYear() - firstYear + 1 },
    (_, i) => firstYear + i
  ).reverse();

  // Chart data (only months with any activity, or all 12 for the year)
  const chartData = monthlyRows.map((r) => ({
    month: r.month,
    revenue:   r.revenue,
    cogs:      r.cogs,
    expenses:  r.expenses,
    netProfit: r.netProfit,
  }));

  // Expense category breakdown for the year
  const expByCat = (expenses ?? []).reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});
  const sortedCats = Object.entries(expByCat).sort((a, b) => b[1] - a[1]);

  const grossMargin = pct(totals.grossProfit, totals.revenue);
  const netMargin   = pct(totals.netProfit, totals.revenue);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Profit & Loss</h2>
          <p className="text-sm text-muted-foreground">Financial summary for {selectedYear}</p>
        </div>
        <form>
          <select
            name="year"
            defaultValue={selectedYear}
            className="rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30 mr-2"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-[#2B4A6B] px-4 py-2 text-sm font-medium text-white hover:bg-[#243f5c] transition-colors"
          >
            Go
          </button>
        </form>
      </div>

      {/* Summary KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Revenue",
            value: formatPKR(totals.revenue),
            sub: `${revenueΔ !== null ? `${revenueΔ >= 0 ? "+" : ""}${revenueΔ}% vs last month` : "Current month"}`,
            positive: revenueΔ === null || revenueΔ >= 0,
          },
          {
            label: "Gross Profit",
            value: formatPKR(totals.grossProfit),
            sub: grossMargin !== null ? `${grossMargin}% gross margin` : "—",
            positive: (totals.grossProfit ?? 0) >= 0,
          },
          {
            label: "Total Expenses",
            value: formatPKR(totals.expenses),
            sub: `COGS excluded`,
            positive: false,
          },
          {
            label: "Net Profit",
            value: formatPKR(totals.netProfit),
            sub: netMargin !== null ? `${netMargin}% net margin` : "—",
            positive: (totals.netProfit ?? 0) >= 0,
          },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-border p-5">
            <p className="text-sm text-muted-foreground mb-1">{card.label}</p>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className={`text-xs mt-1 ${card.positive ? "text-emerald-600" : "text-red-500"}`}>
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
          Monthly Breakdown — {selectedYear}
        </h3>
        <PLBarChart data={chartData} />
      </div>

      {/* Monthly P&L table */}
      <div className="bg-white rounded-xl border border-border p-5 overflow-x-auto">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
          Month-by-Month Statement
        </h3>
        <table className="w-full text-sm min-w-[700px]">
          <thead>
            <tr className="border-b border-border">
              {["Month", "Revenue", "COGS", "Gross Profit", "Gross %", "Expenses", "Net Profit", "Net %"].map((h) => (
                <th
                  key={h}
                  className={cn(
                    "pb-3 font-medium text-muted-foreground pr-4 last:pr-0",
                    h === "Month" ? "text-left" : "text-right"
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {monthlyRows.map((row) => {
              const isCurrentMonth = row.key === `${selectedYear}-${String(now.getMonth() + 1).padStart(2, "0")}`;
              const hasData = row.revenue > 0 || row.expenses > 0;
              return (
                <tr
                  key={row.key}
                  className={cn(
                    "transition-colors",
                    isCurrentMonth ? "bg-[#F7F4F0]" : "hover:bg-muted/20",
                    !hasData && "opacity-40"
                  )}
                >
                  <td className="py-3 pr-4 font-medium">
                    {row.month}
                    {isCurrentMonth && (
                      <span className="ml-2 text-xs text-[#7F6440] font-normal">current</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-right">{formatPKR(row.revenue)}</td>
                  <td className="py-3 pr-4 text-right text-muted-foreground">{formatPKR(row.cogs)}</td>
                  <td className="py-3 pr-4 text-right font-medium">{formatPKR(row.grossProfit)}</td>
                  <td className="py-3 pr-4 text-right text-muted-foreground text-xs">
                    {row.grossMargin !== null ? `${row.grossMargin}%` : "—"}
                  </td>
                  <td className="py-3 pr-4 text-right text-red-600">{formatPKR(row.expenses)}</td>
                  <td className={cn("py-3 pr-4 text-right font-semibold", row.netProfit >= 0 ? "text-emerald-700" : "text-red-600")}>
                    {row.netProfit < 0 && "−"}{formatPKR(Math.abs(row.netProfit))}
                  </td>
                  <td className="py-3 text-right text-xs">
                    {row.netMargin !== null ? (
                      <span className={row.netMargin >= 0 ? "text-emerald-600" : "text-red-500"}>
                        {row.netMargin}%
                      </span>
                    ) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border font-semibold bg-muted/30">
              <td className="py-3 pr-4">Year Total</td>
              <td className="py-3 pr-4 text-right">{formatPKR(totals.revenue)}</td>
              <td className="py-3 pr-4 text-right text-muted-foreground">{formatPKR(totals.cogs)}</td>
              <td className="py-3 pr-4 text-right">{formatPKR(totals.grossProfit)}</td>
              <td className="py-3 pr-4 text-right text-muted-foreground text-xs">
                {grossMargin !== null ? `${grossMargin}%` : "—"}
              </td>
              <td className="py-3 pr-4 text-right text-red-600">{formatPKR(totals.expenses)}</td>
              <td className={cn("py-3 pr-4 text-right", totals.netProfit >= 0 ? "text-emerald-700" : "text-red-600")}>
                {totals.netProfit < 0 && "−"}{formatPKR(Math.abs(totals.netProfit))}
              </td>
              <td className="py-3 text-right text-xs">
                {netMargin !== null ? (
                  <span className={netMargin >= 0 ? "text-emerald-600" : "text-red-500"}>
                    {netMargin}%
                  </span>
                ) : "—"}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Expense breakdown */}
      {sortedCats.length > 0 && (
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Operating Expense Breakdown — {selectedYear}
          </h3>
          <div className="space-y-3">
            {sortedCats.map(([cat, amt]) => {
              const barPct = totals.expenses > 0 ? Math.round((amt / totals.expenses) * 100) : 0;
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{cat}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{barPct}%</span>
                      <span className="font-medium w-28 text-right">{formatPKR(amt)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-400 rounded-full"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-border flex justify-between text-sm font-semibold">
            <span>Total Operating Expenses</span>
            <span className="text-red-600">{formatPKR(totals.expenses)}</span>
          </div>
        </div>
      )}

      {/* Current month highlight */}
      {curr && (
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Current Month Snapshot
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Revenue",     value: curr.revenue,     Δ: revenueΔ },
              { label: "COGS",        value: curr.cogs,        Δ: null },
              { label: "Expenses",    value: curr.expenses,    Δ: null },
              { label: "Net Profit",  value: curr.netProfit,   Δ: profitΔ },
            ].map((item) => {
              const Icon = item.Δ === null ? Minus : item.Δ >= 0 ? TrendingUp : TrendingDown;
              const color = item.Δ === null ? "text-muted-foreground"
                : item.Δ >= 0 ? "text-emerald-600"
                : "text-red-500";
              return (
                <div key={item.label} className="rounded-lg bg-muted/40 p-4">
                  <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                  <p className="text-xl font-bold">
                    {item.value < 0 && "−"}{formatPKR(Math.abs(item.value))}
                  </p>
                  {item.Δ !== null && (
                    <div className={cn("flex items-center gap-1 mt-1 text-xs", color)}>
                      <Icon className="h-3 w-3" />
                      {item.Δ >= 0 ? "+" : ""}{item.Δ}% vs last month
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
