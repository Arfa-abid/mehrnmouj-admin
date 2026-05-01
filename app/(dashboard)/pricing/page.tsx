import { createClient } from "@/lib/supabase/server";
import { formatPKR } from "@/lib/utils";
import { AddCampaignButton } from "@/components/modules/pricing/add-campaign-button";
import { CampaignRow } from "@/components/modules/pricing/campaign-row";
import { Tag, Crown, Users, ShoppingBag } from "lucide-react";

export const revalidate = 0;

const TIER_CONFIG = [
  {
    tier: "regular",
    label: "Regular",
    icon: ShoppingBag,
    color: "border-gray-200 bg-gray-50",
    iconColor: "text-gray-500",
    description: "Standard retail customers. Full retail price applies.",
    badge: "bg-gray-100 text-gray-700",
    perks: ["Full retail pricing", "Standard shipping", "Order history access"],
  },
  {
    tier: "vip",
    label: "VIP",
    icon: Crown,
    color: "border-amber-200 bg-amber-50",
    iconColor: "text-amber-600",
    description: "High-value returning customers. Apply manual discounts or campaigns.",
    badge: "bg-amber-100 text-amber-700",
    perks: ["Priority service", "Exclusive campaign access", "Early sale access"],
  },
  {
    tier: "wholesale",
    label: "Wholesale",
    icon: Users,
    color: "border-blue-200 bg-blue-50",
    iconColor: "text-blue-600",
    description: "Bulk buyers and resellers. Negotiate custom pricing per order.",
    badge: "bg-blue-100 text-blue-700",
    perks: ["Volume-based pricing", "Custom invoicing", "Dedicated channel"],
  },
];

export default async function PricingPage() {
  const supabase = await createClient();

  const [{ data: campaigns }, { data: customers }] = await Promise.all([
    supabase
      .from("campaigns")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("customers")
      .select("tier"),
  ]);

  const tierCounts = (customers ?? []).reduce<Record<string, number>>((acc, c) => {
    acc[c.tier] = (acc[c.tier] ?? 0) + 1;
    return acc;
  }, {});

  const now = new Date();
  const activeCampaigns = (campaigns ?? []).filter((c) => {
    if (!c.is_active) return false;
    if (c.ends_at && new Date(c.ends_at) < now) return false;
    if (c.starts_at && new Date(c.starts_at) > now) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Pricing & Campaigns</h2>
          <p className="text-sm text-muted-foreground">
            {activeCampaigns.length} active campaign{activeCampaigns.length !== 1 ? "s" : ""}
          </p>
        </div>
        <AddCampaignButton />
      </div>

      {/* Customer tiers */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Customer Tiers
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TIER_CONFIG.map((t) => {
            const Icon = t.icon;
            const count = tierCounts[t.tier] ?? 0;
            return (
              <div key={t.tier} className={`rounded-xl border p-5 ${t.color}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-5 w-5 ${t.iconColor}`} />
                    <span className="font-semibold">{t.label}</span>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${t.badge}`}>
                    {count} customer{count !== 1 ? "s" : ""}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{t.description}</p>
                <ul className="space-y-1">
                  {t.perks.map((perk) => (
                    <li key={perk} className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full bg-current shrink-0" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Discount campaigns */}
      <div className="bg-white rounded-xl border border-border p-5">
        <div className="flex items-center gap-2 mb-4">
          <Tag className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Discount Campaigns
          </h3>
        </div>

        {!campaigns?.length ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Tag className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground mb-1">No campaigns yet.</p>
            <p className="text-sm text-muted-foreground">Create percentage or fixed discounts with optional promo codes.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-border">
                  {["Campaign", "Discount", "Min Order", "Starts", "Ends", "Status", ""].map((h) => (
                    <th
                      key={h}
                      className="pb-3 text-left font-medium text-muted-foreground pr-4 last:pr-0"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {campaigns.map((c) => (
                  <CampaignRow key={c.id} campaign={c} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Active campaigns quick-reference */}
      {activeCampaigns.length > 0 && (
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Currently Active
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeCampaigns.map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-emerald-200 bg-emerald-50 p-4"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm">{c.name}</span>
                  <span className="text-xs font-bold text-emerald-700">
                    {c.discount_type === "percentage"
                      ? `${c.discount_value}% off`
                      : `${formatPKR(c.discount_value)} off`}
                  </span>
                </div>
                {c.code && (
                  <span className="inline-block rounded bg-white border border-emerald-200 font-mono text-xs px-2 py-0.5 text-emerald-800 mt-1">
                    {c.code}
                  </span>
                )}
                {c.min_order_amount && (
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Min order: {formatPKR(c.min_order_amount)}
                  </p>
                )}
                {c.ends_at && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Ends: {new Date(c.ends_at).toLocaleDateString("en-PK", {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
