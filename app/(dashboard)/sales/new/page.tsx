import { createClient } from "@/lib/supabase/server";
import { NewSaleForm } from "@/components/modules/sales/new-sale-form";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default async function NewSalePage() {
  const supabase = await createClient();

  const [{ data: products }, { data: customers }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, sku, retail_price, stock")
      .eq("is_active", true)
      .gt("stock", 0)
      .order("name"),
    supabase
      .from("customers")
      .select("id, name, phone")
      .order("name"),
  ]);

  return (
    <div className="max-w-2xl">
      <Link href="/sales" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="h-4 w-4" /> Back to Orders
      </Link>

      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="text-lg font-semibold mb-6">New Order</h2>
        <NewSaleForm products={products ?? []} customers={customers ?? []} />
      </div>
    </div>
  );
}
