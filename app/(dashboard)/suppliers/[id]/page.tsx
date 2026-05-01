import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPKR, formatDate } from "@/lib/utils";
import { ChevronLeft, Star, Plus } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SupplierForm } from "@/components/modules/suppliers/supplier-form";
import { POForm } from "@/components/modules/suppliers/po-form";
import { POStatusButtons } from "@/components/modules/suppliers/po-status-buttons";
import { updateSupplier } from "@/app/(dashboard)/suppliers/actions";
import { cn } from "@/lib/utils";

const PO_STATUS_STYLES: Record<string, string> = {
  draft:     "bg-gray-100 text-gray-600 border-gray-200",
  sent:      "bg-blue-100 text-blue-700 border-blue-200",
  confirmed: "bg-purple-100 text-purple-700 border-purple-200",
  received:  "bg-emerald-100 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-100 text-red-600 border-red-200",
};

export default async function SupplierDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: supplier }, { data: pos }, { data: products }] = await Promise.all([
    supabase.from("suppliers").select("*").eq("id", id).single(),
    supabase.from("purchase_orders")
      .select("id, po_number, status, total, due_date, created_at, items")
      .eq("supplier_id", id)
      .order("created_at", { ascending: false }),
    supabase.from("products").select("id, name, sku, cost_price").eq("is_active", true).order("name"),
  ]);

  if (!supplier) notFound();

  const totalSpend = (pos ?? [])
    .filter((p) => p.status === "received")
    .reduce((s, p) => s + p.total, 0);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/suppliers" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> Suppliers
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">{supplier.name}</span>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-xl border border-border p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-semibold">{supplier.name}</h2>
              {supplier.category && (
                <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">{supplier.category}</span>
              )}
              {supplier.rating && (
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < supplier.rating! ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} />
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {supplier.contact_name  && <span>{supplier.contact_name}</span>}
              {supplier.phone         && <span>{supplier.phone}</span>}
              {supplier.email         && <span>{supplier.email}</span>}
              {supplier.payment_terms && <span>Terms: {supplier.payment_terms}</span>}
            </div>
            {supplier.notes && <p className="text-sm mt-2">{supplier.notes}</p>}
          </div>
          <Sheet>
            <SheetTrigger className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted/50 transition-colors shrink-0">
              Edit
            </SheetTrigger>
            <SheetContent className="overflow-y-auto">
              <SheetHeader><SheetTitle>Edit Supplier</SheetTitle></SheetHeader>
              <div className="mt-6">
                <SupplierForm action={updateSupplier.bind(null, supplier.id)} supplier={supplier} onSuccess={() => {}} />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-4 border-t border-border pt-5">
          <div><p className="text-2xl font-bold">{pos?.length ?? 0}</p><p className="text-xs text-muted-foreground">Purchase orders</p></div>
          <div><p className="text-2xl font-bold">{(pos ?? []).filter(p => p.status === "received").length}</p><p className="text-xs text-muted-foreground">Received</p></div>
          <div><p className="text-2xl font-bold">{formatPKR(totalSpend)}</p><p className="text-xs text-muted-foreground">Total purchased</p></div>
        </div>
      </div>

      {/* Purchase orders */}
      <div className="bg-white rounded-xl border border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Purchase Orders</h3>
          <Sheet>
            <SheetTrigger className="inline-flex items-center gap-1.5 rounded-lg bg-[#7F6440] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#6b5436] transition-colors">
              <Plus className="h-3.5 w-3.5" /> New PO
            </SheetTrigger>
            <SheetContent className="overflow-y-auto">
              <SheetHeader><SheetTitle>New Purchase Order</SheetTitle></SheetHeader>
              <div className="mt-6">
                <POForm supplierId={supplier.id} products={products ?? []} onSuccess={() => {}} />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {!pos?.length ? (
          <p className="text-sm text-muted-foreground">No purchase orders yet.</p>
        ) : (
          <div className="space-y-3">
            {pos.map((po) => (
              <div key={po.id} className="rounded-lg border border-border p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-sm">{po.po_number}</span>
                    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", PO_STATUS_STYLES[po.status])}>
                      {po.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">{formatPKR(po.total)}</p>
                    {po.due_date && <p className="text-xs text-muted-foreground">Due {formatDate(po.due_date)}</p>}
                  </div>
                </div>
                <POStatusButtons poId={po.id} supplierId={supplier.id} status={po.status as "draft" | "sent" | "confirmed" | "received" | "cancelled"} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
