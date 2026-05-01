import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPKR, formatDate } from "@/lib/utils";
import { OrderActionButtons } from "@/components/modules/orders/order-action-buttons";
import { Truck, Clock, CheckCircle2, PackageCheck, Package } from "lucide-react";
import { cn } from "@/lib/utils";

export const revalidate = 0;

type SaleStatus = "pending" | "confirmed" | "dispatched" | "delivered" | "returned";

const STATUS_CONFIG: Record<
  SaleStatus,
  { label: string; icon: React.ElementType; color: string; badge: string }
> = {
  pending:   { label: "Pending",   icon: Clock,         color: "text-amber-600",  badge: "bg-amber-50 text-amber-700 border-amber-200" },
  confirmed: { label: "Confirmed", icon: CheckCircle2,  color: "text-blue-600",   badge: "bg-blue-50 text-blue-700 border-blue-200" },
  dispatched:{ label: "Dispatched",icon: Truck,         color: "text-purple-600", badge: "bg-purple-50 text-purple-700 border-purple-200" },
  delivered: { label: "Delivered", icon: PackageCheck,  color: "text-emerald-600",badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  returned:  { label: "Returned",  icon: Package,       color: "text-red-600",    badge: "bg-red-50 text-red-600 border-red-200" },
};

const ACTIVE_STATUSES: SaleStatus[] = ["pending", "confirmed", "dispatched"];
const COLUMN_ORDER: SaleStatus[] = ["pending", "confirmed", "dispatched"];

export default async function OrdersPage() {
  const supabase = await createClient();

  const { data: sales } = await supabase
    .from("sales")
    .select("id, order_number, status, total, channel, courier, tracking_number, dispatched_at, created_at, customers(name)")
    .in("status", ACTIVE_STATUSES)
    .order("created_at", { ascending: false });

  // Also grab recent delivered/returned for history section
  const { data: completed } = await supabase
    .from("sales")
    .select("id, order_number, status, total, channel, courier, tracking_number, dispatched_at, created_at, customers(name)")
    .in("status", ["delivered", "returned"])
    .order("created_at", { ascending: false })
    .limit(20);

  const grouped = COLUMN_ORDER.reduce<Record<SaleStatus, typeof sales>>((acc, s) => {
    acc[s] = (sales ?? []).filter((o) => o.status === s);
    return acc;
  }, {} as Record<SaleStatus, typeof sales>);

  const CHANNEL_LABELS: Record<string, string> = {
    instagram_dm: "Instagram",
    whatsapp: "WhatsApp",
    website: "Website",
    walk_in: "Walk-in",
    wholesale: "Wholesale",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Order Fulfillment</h2>
        <p className="text-sm text-muted-foreground">
          {(sales ?? []).length} active orders
        </p>
      </div>

      {/* Kanban board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMN_ORDER.map((status) => {
          const cfg = STATUS_CONFIG[status];
          const Icon = cfg.icon;
          const orders = grouped[status] ?? [];
          return (
            <div key={status} className="bg-white rounded-xl border border-border flex flex-col">
              {/* Column header */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
                <Icon className={cn("h-4 w-4", cfg.color)} />
                <span className="font-medium text-sm">{cfg.label}</span>
                <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {orders.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 p-3 space-y-3 min-h-[120px]">
                {orders.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">No orders</p>
                ) : (
                  orders.map((order) => {
                    const customerName = Array.isArray(order.customers)
                      ? order.customers[0]?.name
                      : (order.customers as { name: string } | null)?.name;
                    return (
                      <div key={order.id} className="rounded-lg border border-border bg-[#F7F4F0]/60 p-3">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <Link
                            href={`/sales/${order.id}`}
                            className="font-semibold text-sm text-[#2B4A6B] hover:underline"
                          >
                            {order.order_number}
                          </Link>
                          <span className="text-sm font-medium shrink-0">{formatPKR(order.total)}</span>
                        </div>

                        {customerName && (
                          <p className="text-xs text-muted-foreground mb-1">{customerName}</p>
                        )}

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-muted-foreground">
                            {CHANNEL_LABELS[order.channel] ?? order.channel}
                          </span>
                          <span className="text-xs text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(order.created_at)}
                          </span>
                        </div>

                        {order.courier && (
                          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-purple-700">
                            <Truck className="h-3 w-3" />
                            <span>{order.courier}</span>
                            {order.tracking_number && (
                              <span className="text-muted-foreground">· {order.tracking_number}</span>
                            )}
                          </div>
                        )}

                        <OrderActionButtons
                          orderId={order.id}
                          orderNumber={order.order_number}
                          status={order.status as SaleStatus}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent completed */}
      {(completed ?? []).length > 0 && (
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Recently Completed
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Order", "Customer", "Channel", "Courier", "Status", "Total", "Date"].map((h) => (
                    <th key={h} className="pb-3 text-left font-medium text-muted-foreground pr-4 last:pr-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(completed ?? []).map((order) => {
                  const cfg = STATUS_CONFIG[order.status as SaleStatus];
                  const customerName = Array.isArray(order.customers)
                    ? order.customers[0]?.name
                    : (order.customers as { name: string } | null)?.name;
                  return (
                    <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 pr-4">
                        <Link href={`/sales/${order.id}`} className="font-medium text-[#2B4A6B] hover:underline">
                          {order.order_number}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">{customerName ?? "—"}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{CHANNEL_LABELS[order.channel] ?? order.channel}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{order.courier ?? "—"}</td>
                      <td className="py-3 pr-4">
                        <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", cfg.badge)}>
                          {cfg.label}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-medium">{formatPKR(order.total)}</td>
                      <td className="py-3 text-muted-foreground">{formatDate(order.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
