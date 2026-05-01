import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPKR } from "@/lib/utils";
import { AddCustomerButton } from "@/components/modules/customers/add-customer-button";
import { Crown, Star, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export const revalidate = 0;

const TIER_STYLES: Record<string, { label: string; class: string }> = {
  regular:   { label: "Regular",   class: "bg-gray-100 text-gray-600 border-gray-200" },
  vip:       { label: "VIP",       class: "bg-amber-100 text-amber-700 border-amber-200" },
  wholesale: { label: "Wholesale", class: "bg-blue-100 text-blue-700 border-blue-200" },
};

interface SearchParams { q?: string; tier?: string }

export default async function CustomersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q, tier } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("customers")
    .select("id, name, phone, email, tier, total_spend, created_at")
    .order("total_spend", { ascending: false });

  if (tier) query = query.eq("tier", tier);
  if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`);

  const { data: customers } = await query;

  const vipCount       = (customers ?? []).filter((c) => c.tier === "vip").length;
  const wholesaleCount = (customers ?? []).filter((c) => c.tier === "wholesale").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Customers</h2>
          <p className="text-sm text-muted-foreground">
            {customers?.length ?? 0} total · {vipCount} VIP · {wholesaleCount} wholesale
          </p>
        </div>
        <AddCustomerButton />
      </div>

      {/* Tier summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Regular", count: (customers ?? []).filter(c => c.tier === "regular").length, icon: Users, color: "#64748b" },
          { label: "VIP",     count: vipCount,       icon: Crown, color: "#d97706" },
          { label: "Wholesale", count: wholesaleCount, icon: Star,  color: "#2B4A6B" },
        ].map(({ label, count, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-border p-4 flex items-center gap-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: color + "18" }}>
              <Icon className="h-5 w-5" style={{ color }} />
            </span>
            <div>
              <p className="text-xl font-bold">{count}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-border p-4">
        <form className="flex flex-wrap gap-3">
          <input name="q" defaultValue={q} placeholder="Search name, phone, email…"
            className="flex-1 min-w-48 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30" />
          <select name="tier" defaultValue={tier}
            className="rounded-lg border border-border px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30">
            <option value="">All tiers</option>
            <option value="regular">Regular</option>
            <option value="vip">VIP</option>
            <option value="wholesale">Wholesale</option>
          </select>
          <button type="submit" className="rounded-lg bg-[#2B4A6B] px-4 py-2 text-sm font-medium text-white hover:bg-[#243f5c] transition-colors">
            Filter
          </button>
          {(q || tier) && (
            <a href="/customers" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-colors">Clear</a>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border p-5">
        {!customers?.length ? (
          <div className="flex flex-col items-center py-16 text-center">
            <p className="text-muted-foreground">No customers yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Name", "Phone", "Email", "Tier", "Total Spend"].map((h, i) => (
                  <th key={h} className={cn("pb-3 text-left font-medium text-muted-foreground", i === 4 && "text-right")}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((c) => {
                const t = TIER_STYLES[c.tier] ?? TIER_STYLES.regular;
                return (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 pr-4">
                      <Link href={`/customers/${c.id}`} className="font-medium text-[#2B4A6B] hover:underline">
                        {c.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{c.phone ?? "—"}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{c.email ?? "—"}</td>
                    <td className="py-3 pr-4">
                      <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", t.class)}>
                        {t.label}
                      </span>
                    </td>
                    <td className="py-3 text-right font-medium">{formatPKR(c.total_spend)}</td>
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
