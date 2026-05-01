import { createClient } from "@/lib/supabase/server";
import { ProductTable } from "@/components/modules/inventory/product-table";
import { AddProductButton } from "@/components/modules/inventory/add-product-button";
import { Package } from "lucide-react";

export const revalidate = 0;

interface SearchParams {
  q?: string;
  category?: string;
  stock?: string;
}

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q, category, stock } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("id, name, sku, category, cost_price, retail_price, stock, low_stock_threshold, description, is_active")
    .order("created_at", { ascending: false });

  if (q) query = query.or(`name.ilike.%${q}%,sku.ilike.%${q}%`);
  if (category) query = query.eq("category", category);
  if (stock === "low") query = query.filter("stock", "lte", "low_stock_threshold");

  const { data: products } = await query;

  const { data: categories } = await supabase
    .from("products")
    .select("category")
    .not("category", "is", null);

  const uniqueCategories = [...new Set((categories ?? []).map((c) => c.category).filter(Boolean))] as string[];

  const totalProducts = products?.length ?? 0;
  const lowStockCount = (products ?? []).filter((p) => p.stock <= p.low_stock_threshold).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Products</h2>
          <p className="text-sm text-muted-foreground">
            {totalProducts} total
            {lowStockCount > 0 && (
              <span className="ml-2 text-amber-600 font-medium">· {lowStockCount} low stock</span>
            )}
          </p>
        </div>
        <AddProductButton />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-border p-4">
        <form className="flex flex-wrap gap-3">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by name or SKU…"
            className="flex-1 min-w-48 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          />
          <select
            name="category"
            defaultValue={category}
            className="rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30 bg-white"
          >
            <option value="">All categories</option>
            {uniqueCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            name="stock"
            defaultValue={stock}
            className="rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30 bg-white"
          >
            <option value="">All stock levels</option>
            <option value="low">Low stock only</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-[#2B4A6B] px-4 py-2 text-sm font-medium text-white hover:bg-[#243f5c] transition-colors"
          >
            Filter
          </button>
          {(q || category || stock) && (
            <a
              href="/inventory"
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-colors"
            >
              Clear
            </a>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border p-5">
        <ProductTable products={products ?? []} />
      </div>
    </div>
  );
}
