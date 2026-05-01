import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPKR, formatDate } from "@/lib/utils";
import { ChevronLeft, Pencil } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CustomerForm } from "@/components/modules/customers/customer-form";
import { updateCustomer } from "@/app/(dashboard)/customers/actions";
import { cn } from "@/lib/utils";

const TIER_STYLES: Record<string, string> = {
  regular:   "bg-gray-100 text-gray-600 border-gray-200",
  vip:       "bg-amber-100 text-amber-700 border-amber-200",
  wholesale: "bg-blue-100 text-blue-700 border-blue-200",
};

const STATUS_STYLES: Record<string, string> = {
  pending:    "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed:  "bg-blue-100 text-blue-800 border-blue-200",
  dispatched: "bg-purple-100 text-purple-800 border-purple-200",
  delivered:  "bg-emerald-100 text-emerald-800 border-emerald-200",
  returned:   "bg-red-100 text-red-800 border-red-200",
};

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: customer }, { data: orders }] = await Promise.all([
    supabase.from("customers").select("*").eq("id", id).single(),
    supabase.from("sales")
      .select("id, order_number, status, channel, total, created_at")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (!customer) notFound();

  const deliveredRevenue = (orders ?? [])
    .filter((o) => o.status === "delivered")
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="max-w-3xl space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link href="/customers" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> Customers
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">{customer.name}</span>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-xl border border-border p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">{customer.name}</h2>
              <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize", TIER_STYLES[customer.tier])}>
                {customer.tier}
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {customer.phone && <span>{customer.phone}</span>}
              {customer.email && <span>{customer.email}</span>}
              <span>Since {formatDate(customer.created_at)}</span>
            </div>
            {customer.notes && <p className="text-sm text-foreground mt-2">{customer.notes}</p>}
          </div>
          <Sheet>
            <SheetTrigger className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted/50 transition-colors">
              <Pencil className="h-3.5 w-3.5" /> Edit
            </SheetTrigger>
            <SheetContent className="overflow-y-auto">
              <SheetHeader><SheetTitle>Edit Customer</SheetTitle></SheetHeader>
              <div className="mt-6">
                <CustomerForm
                  action={updateCustomer.bind(null, customer.id)}
                  customer={customer}
                  onSuccess={() => {}}
                />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Stats */}
        <div className="mt-5 grid grid-cols-3 gap-4 border-t border-border pt-5">
          <div>
            <p className="text-2xl font-bold">{orders?.length ?? 0}</p>
            <p className="text-xs text-muted-foreground">Total orders</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{formatPKR(customer.total_spend)}</p>
            <p className="text-xs text-muted-foreground">Lifetime spend</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{formatPKR(deliveredRevenue)}</p>
            <p className="text-xs text-muted-foreground">Delivered revenue</p>
          </div>
        </div>
      </div>

      {/* Order history */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">Order History</h3>
        {!orders?.length ? (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Order", "Status", "Total", "Date"].map((h, i) => (
                  <th key={h} className={cn("pb-3 text-left font-medium text-muted-foreground", i >= 2 && "text-right")}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 pr-4">
                    <Link href={`/sales/${o.id}`} className="font-medium text-[#2B4A6B] hover:underline">
                      {o.order_number}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", STATUS_STYLES[o.status])}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right font-medium">{formatPKR(o.total)}</td>
                  <td className="py-3 text-right text-muted-foreground">{formatDate(o.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
