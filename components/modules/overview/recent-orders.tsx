import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatPKR, formatDate } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  pending:    "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed:  "bg-blue-100 text-blue-800 border-blue-200",
  dispatched: "bg-purple-100 text-purple-800 border-purple-200",
  delivered:  "bg-emerald-100 text-emerald-800 border-emerald-200",
  returned:   "bg-red-100 text-red-800 border-red-200",
};

const channelLabel: Record<string, string> = {
  instagram_dm: "Instagram",
  whatsapp:     "WhatsApp",
  website:      "Website",
  walk_in:      "Walk-in",
  wholesale:    "Wholesale",
};

interface Order {
  id: string;
  order_number: string;
  status: string;
  channel: string;
  total: number;
  created_at: string;
  customers: { name: string } | null;
}

export function RecentOrders({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
        No orders yet
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="pb-3 text-left font-medium text-muted-foreground">Order</th>
            <th className="pb-3 text-left font-medium text-muted-foreground">Customer</th>
            <th className="pb-3 text-left font-medium text-muted-foreground">Channel</th>
            <th className="pb-3 text-left font-medium text-muted-foreground">Status</th>
            <th className="pb-3 text-right font-medium text-muted-foreground">Total</th>
            <th className="pb-3 text-right font-medium text-muted-foreground">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-muted/30 transition-colors">
              <td className="py-3 pr-4">
                <Link href={`/sales/${order.id}`} className="font-medium text-[#2B4A6B] hover:underline">
                  {order.order_number}
                </Link>
              </td>
              <td className="py-3 pr-4 text-muted-foreground">
                {order.customers?.name ?? "—"}
              </td>
              <td className="py-3 pr-4 text-muted-foreground">
                {channelLabel[order.channel] ?? order.channel}
              </td>
              <td className="py-3 pr-4">
                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${statusStyles[order.status] ?? ""}`}>
                  {order.status}
                </span>
              </td>
              <td className="py-3 pl-4 text-right font-medium">{formatPKR(order.total)}</td>
              <td className="py-3 pl-4 text-right text-muted-foreground">{formatDate(order.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
