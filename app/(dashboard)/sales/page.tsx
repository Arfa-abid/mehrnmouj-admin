import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPKR, formatDate } from "@/lib/utils";
import { Plus } from "lucide-react";

export const revalidate = 0;

const STATUS_STYLES: Record<string, string> = {
  pending:    "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed:  "bg-blue-100 text-blue-800 border-blue-200",
  dispatched: "bg-purple-100 text-purple-800 border-purple-200",
  delivered:  "bg-emerald-100 text-emerald-800 border-emerald-200",
  returned:   "bg-red-100 text-red-800 border-red-200",
};

const CHANNEL_LABELS: Record<string, string> = {
  instagram_dm: "Instagram",
  whatsapp:     "WhatsApp",
  website:      "Website",
  walk_in:      "Walk-in",
  wholesale:    "Wholesale",
};

interface SearchParams { q?: string; status?: string; channel?: string }

export default async function SalesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q, status, channel } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("sales")
    .select("id, order_number, status, channel, total, created_at, customers(name)")
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);
  if (channel) query = query.eq("channel", channel);
  if (q) query = query.ilike("order_number", `%${q}%`);

  const { data: sales } = await query;

  const totalRevenue = (sales ?? [])
    .filter((s) => ["confirmed", "dispatched", "delivered"].includes(s.status))
    .reduce((sum, s) => sum + s.total, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Orders</h2>
          <p className="text-sm text-muted-foreground">
            {sales?.length ?? 0} orders · {formatPKR(totalRevenue)} confirmed revenue
          </p>
        </div>
        <Link
          href="/sales/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#7F6440] px-4 py-2 text-sm font-medium text-white hover:bg-[#6b5436] transition-colors"
        >
          <Plus className="h-4 w-4" /> New Order
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-border p-4">
        <form className="flex flex-wrap gap-3">
          <input
            name="q" defaultValue={q}
            placeholder="Search order number…"
            className="flex-1 min-w-48 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          />
          <select name="status" defaultValue={status}
            className="rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30">
            <option value="">All statuses</option>
            {["pending","confirmed","dispatched","delivered","returned"].map((s) => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
          <select name="channel" defaultValue={channel}
            className="rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30">
            <option value="">All channels</option>
            {Object.entries(CHANNEL_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <button type="submit" className="rounded-lg bg-[#2B4A6B] px-4 py-2 text-sm font-medium text-white hover:bg-[#243f5c] transition-colors">
            Filter
          </button>
          {(q || status || channel) && (
            <a href="/sales" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-colors">
              Clear
            </a>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border p-5">
        {!sales?.length ? (
          <div className="flex flex-col items-center py-16 text-center">
            <p className="text-muted-foreground">No orders yet.</p>
            <Link href="/sales/new" className="mt-3 text-sm text-[#2B4A6B] hover:underline font-medium">
              Create your first order →
            </Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Order", "Customer", "Channel", "Status", "Total", "Date"].map((h, i) => (
                  <th key={h} className={`pb-3 text-left font-medium text-muted-foreground ${i >= 4 ? "text-right" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sales.map((sale) => {
                const customer = Array.isArray(sale.customers) ? sale.customers[0] : sale.customers;
                return (
                  <tr key={sale.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 pr-4">
                      <Link href={`/sales/${sale.id}`} className="font-medium text-[#2B4A6B] hover:underline">
                        {sale.order_number}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{customer?.name ?? "—"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{CHANNEL_LABELS[sale.channel] ?? sale.channel}</td>
                    <td className="py-3 pr-4">
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[sale.status] ?? ""}`}>
                        {sale.status}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right font-medium">{formatPKR(sale.total)}</td>
                    <td className="py-3 pl-4 text-right text-muted-foreground">{formatDate(sale.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
