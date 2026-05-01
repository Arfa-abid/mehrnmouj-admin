import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AddSupplierButton } from "@/components/modules/suppliers/add-supplier-button";
import { Star } from "lucide-react";

export const revalidate = 0;

interface SearchParams { q?: string; category?: string }

export default async function SuppliersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q, category } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("suppliers")
    .select("id, name, category, contact_name, phone, email, payment_terms, rating")
    .order("name");

  if (q) query = query.or(`name.ilike.%${q}%,contact_name.ilike.%${q}%`);
  if (category) query = query.eq("category", category);

  const { data: suppliers } = await query;
  const { data: allCategories } = await supabase.from("suppliers").select("category").not("category", "is", null);
  const uniqueCategories = [...new Set((allCategories ?? []).map((c) => c.category).filter(Boolean))] as string[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Suppliers</h2>
          <p className="text-sm text-muted-foreground">{suppliers?.length ?? 0} vendors</p>
        </div>
        <AddSupplierButton />
      </div>

      <div className="bg-white rounded-xl border border-border p-4">
        <form className="flex flex-wrap gap-3">
          <input name="q" defaultValue={q} placeholder="Search name or contact…"
            className="flex-1 min-w-48 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30" />
          <select name="category" defaultValue={category}
            className="rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30">
            <option value="">All categories</option>
            {uniqueCategories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="rounded-lg bg-[#2B4A6B] px-4 py-2 text-sm font-medium text-white hover:bg-[#243f5c] transition-colors">
            Filter
          </button>
          {(q || category) && (
            <a href="/suppliers" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-colors">Clear</a>
          )}
        </form>
      </div>

      <div className="bg-white rounded-xl border border-border p-5">
        {!suppliers?.length ? (
          <div className="flex flex-col items-center py-16 text-center">
            <p className="text-muted-foreground">No suppliers yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Name", "Category", "Contact", "Phone", "Payment Terms", "Rating"].map((h) => (
                  <th key={h} className="pb-3 text-left font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {suppliers.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 pr-4">
                    <Link href={`/suppliers/${s.id}`} className="font-medium text-[#2B4A6B] hover:underline">{s.name}</Link>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{s.category ?? "—"}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{s.contact_name ?? "—"}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{s.phone ?? "—"}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{s.payment_terms ?? "—"}</td>
                  <td className="py-3">
                    {s.rating ? (
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-3.5 w-3.5 ${i < s.rating! ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} />
                        ))}
                      </div>
                    ) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
