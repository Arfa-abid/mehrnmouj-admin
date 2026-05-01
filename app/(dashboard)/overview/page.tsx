import { createClient } from "@/lib/supabase/server";
import { formatPKR } from "@/lib/utils";
import { KpiCard } from "@/components/modules/overview/kpi-card";
import { RevenueChart } from "@/components/modules/overview/revenue-chart";
import { LowStockAlert } from "@/components/modules/overview/low-stock-alert";
import { RecentOrders } from "@/components/modules/overview/recent-orders";
import {
  TrendingUp,
  ShoppingCart,
  Users,
  Receipt,
  Package,
  Percent,
} from "lucide-react";

export const revalidate = 60;

export default async function OverviewPage() {
  const supabase = await createClient();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59).toISOString();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [
    { data: salesThisMonth },
    { data: salesLastMonth },
    { data: expensesThisMonth },
    { data: customerCount },
    { data: lowStockItems },
    { data: recentOrders },
    { data: dailySales },
  ] = await Promise.all([
    supabase
      .from("sales")
      .select("total, status")
      .gte("created_at", startOfMonth)
      .in("status", ["confirmed", "dispatched", "delivered"]),

    supabase
      .from("sales")
      .select("total, status")
      .gte("created_at", startOfLastMonth)
      .lte("created_at", endOfLastMonth)
      .in("status", ["confirmed", "dispatched", "delivered"]),

    supabase
      .from("expenses")
      .select("amount")
      .gte("date", startOfMonth.slice(0, 10)),

    supabase
      .from("customers")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("products")
      .select("id, name, sku, stock, low_stock_threshold")
      .filter("stock", "lte", "low_stock_threshold")
      .eq("is_active", true),

    supabase
      .from("sales")
      .select("id, order_number, status, channel, total, created_at, customers(name)")
      .order("created_at", { ascending: false })
      .limit(8),

    supabase
      .from("sales")
      .select("created_at, total")
      .gte("created_at", thirtyDaysAgo)
      .in("status", ["confirmed", "dispatched", "delivered"])
      .order("created_at", { ascending: true }),
  ]);

  // KPI calculations
  const revenueThisMonth = (salesThisMonth ?? []).reduce((s, r) => s + r.total, 0);
  const revenueLastMonth = (salesLastMonth ?? []).reduce((s, r) => s + r.total, 0);
  const ordersThisMonth = (salesThisMonth ?? []).length;
  const totalExpenses = (expensesThisMonth ?? []).reduce((s, r) => s + r.amount, 0);
  const grossProfit = revenueThisMonth - totalExpenses;
  const avgOrderValue = ordersThisMonth > 0 ? Math.round(revenueThisMonth / ordersThisMonth) : 0;

  const revenueTrend = revenueLastMonth > 0
    ? { value: `${Math.abs(Math.round(((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100))}%`, up: revenueThisMonth >= revenueLastMonth }
    : null;

  // Build daily revenue chart data (last 30 days)
  const revenueByDay: Record<string, number> = {};
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toLocaleDateString("en-PK", { timeZone: "Asia/Karachi", day: "numeric", month: "short" });
    revenueByDay[key] = 0;
  }
  (dailySales ?? []).forEach(({ created_at, total }) => {
    const key = new Date(created_at).toLocaleDateString("en-PK", { timeZone: "Asia/Karachi", day: "numeric", month: "short" });
    if (key in revenueByDay) revenueByDay[key] += total;
  });
  const chartData = Object.entries(revenueByDay).map(([date, revenue]) => ({ date, revenue }));

  // Filter low stock (DB filter may not work on column comparison, filter in JS too)
  const lowStock = (lowStockItems ?? []).filter(p => p.stock <= p.low_stock_threshold);

  return (
    <div className="space-y-6">
      {/* Low stock alert */}
      <LowStockAlert items={lowStock} />

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          title="Revenue (MTD)"
          value={formatPKR(revenueThisMonth)}
          icon={TrendingUp}
          trend={revenueTrend}
          accent="#7F6440"
        />
        <KpiCard
          title="Orders (MTD)"
          value={ordersThisMonth.toString()}
          icon={ShoppingCart}
          accent="#2B4A6B"
        />
        <KpiCard
          title="Avg Order"
          value={formatPKR(avgOrderValue)}
          icon={Percent}
          accent="#7F6440"
        />
        <KpiCard
          title="Expenses (MTD)"
          value={formatPKR(totalExpenses)}
          icon={Receipt}
          accent="#dc2626"
        />
        <KpiCard
          title="Gross Profit"
          value={formatPKR(grossProfit)}
          sub="Revenue − Expenses"
          icon={TrendingUp}
          accent={grossProfit >= 0 ? "#16a34a" : "#dc2626"}
        />
        <KpiCard
          title="Customers"
          value={(customerCount as unknown as { count: number } | null)?.count?.toString() ?? "0"}
          icon={Users}
          accent="#2B4A6B"
        />
      </div>

      {/* Revenue chart + recent orders */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Revenue — Last 30 Days</h2>
            <span className="text-xs text-muted-foreground">PKR</span>
          </div>
          <div style={{ height: 260 }}>
            <RevenueChart data={chartData} />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Low Stock</h2>
            <Package className="h-4 w-4 text-muted-foreground" />
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">All items are well stocked.</p>
          ) : (
            <div className="space-y-2">
              {lowStock.slice(0, 8).map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="truncate text-foreground">{item.name}</span>
                  <span className={`font-semibold ml-2 ${item.stock === 0 ? "text-red-600" : "text-amber-600"}`}>
                    {item.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl border border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Recent Orders</h2>
          <a href="/sales" className="text-xs text-[#2B4A6B] hover:underline font-medium">View all →</a>
        </div>
        <RecentOrders orders={(recentOrders ?? []).map(o => ({
          ...o,
          customers: Array.isArray(o.customers) ? (o.customers[0] ?? null) : o.customers,
        }))} />
      </div>
    </div>
  );
}
