import { createClient } from "@/lib/supabase/server";
import { formatPKR } from "@/lib/utils";
import { RevenueTrendChart } from "@/components/modules/analytics/revenue-trend-chart";
import { ChannelChart } from "@/components/modules/analytics/channel-chart";
import { StatusDonut } from "@/components/modules/analytics/status-donut";
import { TrendingUp, ShoppingBag, Users, Package } from "lucide-react";

export const revalidate = 0;

const CHANNEL_LABELS: Record<string, string> = {
  instagram_dm: "Instagram",
  whatsapp: "WhatsApp",
  website: "Website",
  walk_in: "Walk-in",
  wholesale: "Wholesale",
};

const STATUS_COLORS: Record<string, string> = {
  pending:    "#f59e0b",
  confirmed:  "#3b82f6",
  dispatched: "#8b5cf6",
  delivered:  "#10b981",
  returned:   "#ef4444",
};

function getMonthKey(dateStr: string) {
  return dateStr.slice(0, 7); // "YYYY-MM"
}

function monthLabel(key: string) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1).toLocaleString("en-PK", { month: "short", year: "2-digit" });
}

export default async function AnalyticsPage() {
  const supabase = await createClient();

  const [
    { data: sales },
    { data: expenses },
    { data: customers },
    { data: products },
  ] = await Promise.all([
    supabase.from("sales").select("id, total, status, channel, created_at, items"),
    supabase.from("expenses").select("amount, date, category"),
    supabase.from("customers").select("id, created_at, tier, total_spend"),
    supabase.from("products").select("id, name, sku, stock, retail_price, cost_price, is_active"),
  ]);

  // ---------- KPIs ----------
  const now = new Date();
  const thisMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, "0")}`;

  const deliveredSales = (sales ?? []).filter((s) => s.status === "delivered");

  const thisMonthRevenue = deliveredSales
    .filter((s) => getMonthKey(s.created_at) === thisMonthKey)
    .reduce((a, s) => a + s.total, 0);

  const lastMonthRevenue = deliveredSales
    .filter((s) => getMonthKey(s.created_at) === lastMonthKey)
    .reduce((a, s) => a + s.total, 0);

  const revenueChange = lastMonthRevenue > 0
    ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
    : null;

  const thisMonthOrders = (sales ?? []).filter((s) => getMonthKey(s.created_at) === thisMonthKey).length;
  const lastMonthOrders = (sales ?? []).filter((s) => getMonthKey(s.created_at) === lastMonthKey).length;
  const ordersChange = lastMonthOrders > 0
    ? Math.round(((thisMonthOrders - lastMonthOrders) / lastMonthOrders) * 100)
    : null;

  const thisMonthCustomers = (customers ?? []).filter(
    (c) => getMonthKey(c.created_at) === thisMonthKey
  ).length;

  const avgOrderValue = deliveredSales.length > 0
    ? Math.round(deliveredSales.reduce((a, s) => a + s.total, 0) / deliveredSales.length)
    : 0;

  // ---------- 12-month revenue / expenses / profit trend ----------
  const months: string[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }

  const trendData = months.map((m) => {
    const rev = deliveredSales
      .filter((s) => getMonthKey(s.created_at) === m)
      .reduce((a, s) => a + s.total, 0);
    const exp = (expenses ?? [])
      .filter((e) => getMonthKey(e.date) === m)
      .reduce((a, e) => a + e.amount, 0);
    return { month: monthLabel(m), revenue: rev, expenses: exp, profit: Math.max(0, rev - exp) };
  });

  // ---------- Channel breakdown ----------
  const channelMap: Record<string, { orders: number; revenue: number }> = {};
  for (const s of sales ?? []) {
    if (!channelMap[s.channel]) channelMap[s.channel] = { orders: 0, revenue: 0 };
    channelMap[s.channel].orders += 1;
    channelMap[s.channel].revenue += s.total;
  }
  const channelData = Object.entries(channelMap)
    .map(([ch, v]) => ({ channel: CHANNEL_LABELS[ch] ?? ch, ...v }))
    .sort((a, b) => b.revenue - a.revenue);

  // ---------- Order status distribution ----------
  const statusMap: Record<string, number> = {};
  for (const s of sales ?? []) {
    statusMap[s.status] = (statusMap[s.status] ?? 0) + 1;
  }
  const statusData = Object.entries(statusMap).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: STATUS_COLORS[name] ?? "#94a3b8",
  }));

  // ---------- Top products by revenue ----------
  type LineItem = { product_id: string; name: string; qty: number; unit_price: number };
  const productRevMap: Record<string, { name: string; units: number; revenue: number }> = {};
  for (const s of deliveredSales) {
    const items = s.items as LineItem[];
    for (const item of items) {
      if (!productRevMap[item.product_id]) {
        productRevMap[item.product_id] = { name: item.name, units: 0, revenue: 0 };
      }
      productRevMap[item.product_id].units += item.qty;
      productRevMap[item.product_id].revenue += item.qty * item.unit_price;
    }
  }
  const topProducts = Object.values(productRevMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  // ---------- Customer tier breakdown ----------
  const tierCount = (customers ?? []).reduce<Record<string, number>>((acc, c) => {
    acc[c.tier] = (acc[c.tier] ?? 0) + 1;
    return acc;
  }, {});

  // ---------- Low stock count ----------
  const lowStockCount = (products ?? []).filter(
    (p) => p.is_active && p.stock <= 5
  ).length;

  const kpis = [
    {
      label: "Revenue This Month",
      value: formatPKR(thisMonthRevenue),
      sub: revenueChange !== null
        ? `${revenueChange >= 0 ? "+" : ""}${revenueChange}% vs last month`
        : "First month of data",
      positive: revenueChange === null || revenueChange >= 0,
      icon: TrendingUp,
    },
    {
      label: "Orders This Month",
      value: thisMonthOrders.toString(),
      sub: ordersChange !== null
        ? `${ordersChange >= 0 ? "+" : ""}${ordersChange}% vs last month`
        : "First month of data",
      positive: ordersChange === null || ordersChange >= 0,
      icon: ShoppingBag,
    },
    {
      label: "New Customers",
      value: thisMonthCustomers.toString(),
      sub: `${customers?.length ?? 0} total customers`,
      positive: true,
      icon: Users,
    },
    {
      label: "Avg Order Value",
      value: formatPKR(avgOrderValue),
      sub: `${deliveredSales.length} delivered orders`,
      positive: true,
      icon: Package,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Analytics</h2>
        <p className="text-sm text-muted-foreground">Business performance overview</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white rounded-xl border border-border p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">{kpi.label}</p>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">{kpi.value}</p>
              <p className={`text-xs mt-1 ${kpi.positive ? "text-emerald-600" : "text-red-500"}`}>
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue trend */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
          12-Month Revenue vs Expenses vs Profit
        </h3>
        <RevenueTrendChart data={trendData} />
      </div>

      {/* Channel + Status row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Revenue by Channel
          </h3>
          {channelData.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No data yet</p>
          ) : (
            <ChannelChart data={channelData} />
          )}
        </div>

        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Order Status Distribution
          </h3>
          {statusData.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No orders yet</p>
          ) : (
            <StatusDonut data={statusData} />
          )}
        </div>
      </div>

      {/* Top products + Customer tiers row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Top Products by Revenue
          </h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No delivered sales yet</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, i) => {
                const maxRev = topProducts[0].revenue;
                const pct = maxRev > 0 ? Math.round((p.revenue / maxRev) * 100) : 0;
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium truncate mr-4">{p.name}</span>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs text-muted-foreground">{p.units} units</span>
                        <span className="font-semibold">{formatPKR(p.revenue)}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#7F6440] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-border p-5 space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Customer Breakdown
          </h3>

          {/* Tier counts */}
          <div className="grid grid-cols-3 gap-3">
            {(["regular", "vip", "wholesale"] as const).map((tier) => (
              <div key={tier} className="text-center rounded-lg bg-muted/50 p-3">
                <p className="text-2xl font-bold">{tierCount[tier] ?? 0}</p>
                <p className="text-xs text-muted-foreground capitalize mt-0.5">{tier}</p>
              </div>
            ))}
          </div>

          {/* Inventory health */}
          <div className="border-t border-border pt-4">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Inventory Health
            </h4>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-2xl font-bold">{(products ?? []).filter((p) => p.is_active).length}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Active Products</p>
              </div>
              <div className={`rounded-lg p-3 ${lowStockCount > 0 ? "bg-amber-50" : "bg-muted/50"}`}>
                <p className={`text-2xl font-bold ${lowStockCount > 0 ? "text-amber-600" : ""}`}>
                  {lowStockCount}
                </p>
                <p className={`text-xs mt-0.5 ${lowStockCount > 0 ? "text-amber-600" : "text-muted-foreground"}`}>
                  Low Stock
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
