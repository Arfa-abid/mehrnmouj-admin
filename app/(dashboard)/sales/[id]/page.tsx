import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPKR, formatDate } from "@/lib/utils";
import { StatusFlow } from "@/components/modules/sales/status-flow";
import { ChevronLeft, Truck } from "lucide-react";

const CHANNEL_LABELS: Record<string, string> = {
  instagram_dm: "Instagram DM",
  whatsapp:     "WhatsApp",
  website:      "Website",
  walk_in:      "Walk-in",
  wholesale:    "Wholesale",
};

interface LineItem {
  product_id: string;
  name: string;
  qty: number;
  unit_price: number;
}

export default async function SaleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: sale } = await supabase
    .from("sales")
    .select("*, customers(name, phone, email, tier)")
    .eq("id", id)
    .single();

  if (!sale) notFound();

  const items = sale.items as LineItem[];
  const customer = Array.isArray(sale.customers) ? sale.customers[0] : sale.customers;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/sales" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> Orders
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">{sale.order_number}</span>
      </div>

      {/* Status flow */}
      <div className="bg-white rounded-xl border border-border p-5 space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Order Status</h2>
        <StatusFlow
          saleId={sale.id}
          orderNumber={sale.order_number}
          status={sale.status as "pending" | "confirmed" | "dispatched" | "delivered" | "returned"}
        />
        {sale.courier && (
          <div className="flex items-center gap-2 text-sm border-t border-border pt-4">
            <Truck className="h-4 w-4 text-purple-600" />
            <span className="font-medium text-purple-700">{sale.courier}</span>
            {sale.tracking_number && (
              <span className="text-muted-foreground">· {sale.tracking_number}</span>
            )}
            {sale.dispatched_at && (
              <span className="text-muted-foreground ml-auto">Dispatched {formatDate(sale.dispatched_at)}</span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Order info */}
        <div className="bg-white rounded-xl border border-border p-5 space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Order Info</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Order #</dt>
              <dd className="font-medium">{sale.order_number}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Channel</dt>
              <dd>{CHANNEL_LABELS[sale.channel] ?? sale.channel}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Date</dt>
              <dd>{formatDate(sale.created_at)}</dd>
            </div>
            {sale.notes && (
              <div className="pt-2 border-t border-border">
                <dt className="text-muted-foreground mb-1">Notes</dt>
                <dd className="text-foreground">{sale.notes}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Customer info */}
        <div className="bg-white rounded-xl border border-border p-5 space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Customer</h2>
          {customer ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Name</dt>
                <dd className="font-medium">
                  <Link href={`/customers`} className="text-[#2B4A6B] hover:underline">{customer.name}</Link>
                </dd>
              </div>
              {customer.phone && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>{customer.phone}</dd>
                </div>
              )}
              {customer.email && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd>{customer.email}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tier</dt>
                <dd className="capitalize">{customer.tier}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Walk-in / no customer</p>
          )}
        </div>
      </div>

      {/* Line items */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">Items</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-left font-medium text-muted-foreground">Product</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">Qty</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">Unit Price</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item, i) => (
              <tr key={i}>
                <td className="py-3 pr-4 font-medium">{item.name}</td>
                <td className="py-3 pr-4 text-right text-muted-foreground">{item.qty}</td>
                <td className="py-3 pr-4 text-right text-muted-foreground">{formatPKR(item.unit_price)}</td>
                <td className="py-3 text-right font-medium">{formatPKR(item.qty * item.unit_price)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-border">
              <td colSpan={3} className="pt-3 text-right text-muted-foreground text-sm">Subtotal</td>
              <td className="pt-3 text-right font-medium">{formatPKR(sale.subtotal)}</td>
            </tr>
            {sale.discount > 0 && (
              <tr>
                <td colSpan={3} className="pt-1 text-right text-muted-foreground text-sm">Discount</td>
                <td className="pt-1 text-right text-red-600 font-medium">− {formatPKR(sale.discount)}</td>
              </tr>
            )}
            <tr>
              <td colSpan={3} className="pt-2 text-right font-semibold">Total</td>
              <td className="pt-2 text-right font-bold text-[#7F6440] text-base">{formatPKR(sale.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
