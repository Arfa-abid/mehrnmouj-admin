import { createClient } from "@/lib/supabase/server";
import { formatPKR } from "@/lib/utils";
import { ChannelRadar } from "@/components/modules/marketing/channel-stats";
import { CopyTemplateButton } from "@/components/modules/marketing/copy-template-button";
import { MessageCircle, Globe, Users, Tag, TrendingUp, AtSign } from "lucide-react";
import { cn } from "@/lib/utils";

export const revalidate = 0;

const CHANNEL_META: Record<string, { label: string; icon: React.ElementType; color: string; badge: string }> = {
  instagram_dm: { label: "Instagram DM", icon: AtSign,         color: "text-pink-600",   badge: "bg-pink-50 text-pink-700 border-pink-200" },
  whatsapp:     { label: "WhatsApp",     icon: MessageCircle,  color: "text-emerald-600", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  website:      { label: "Website",      icon: Globe,          color: "text-blue-600",    badge: "bg-blue-50 text-blue-700 border-blue-200" },
  walk_in:      { label: "Walk-in",      icon: Users,          color: "text-amber-600",   badge: "bg-amber-50 text-amber-700 border-amber-200" },
  wholesale:    { label: "Wholesale",    icon: Tag,            color: "text-purple-600",  badge: "bg-purple-50 text-purple-700 border-purple-200" },
};

// Message templates for each channel
const TEMPLATES = [
  {
    label: "Order Confirmed — WhatsApp",
    channel: "whatsapp",
    text: `Assalam o Alaikum! 🌸

Your order *[ORDER#]* has been confirmed. Thank you for choosing Mehr n Mouj.

We are carefully preparing your saree and will dispatch it soon. You will receive tracking details once shipped.

For any queries, feel free to message us here. 💛`,
  },
  {
    label: "Dispatch Notification — WhatsApp",
    channel: "whatsapp",
    text: `Assalam o Alaikum! ✨

Great news! Your Mehr n Mouj order *[ORDER#]* has been dispatched via *[COURIER]*.

Tracking: *[TRACKING#]*

Expected delivery in 2–4 working days. Please inspect the parcel before signing. 📦`,
  },
  {
    label: "New Arrival — Instagram DM",
    channel: "instagram_dm",
    text: `Assalam o Alaikum! 🌺

We just dropped a stunning new collection at Mehr n Mouj — pure luxury, every thread.

Check out our latest arrivals and DM us to place your order. Limited pieces available! ✨

#MehrnMouj #LuxurySarees #NewCollection`,
  },
  {
    label: "Eid Sale — WhatsApp Broadcast",
    channel: "whatsapp",
    text: `🌙 Eid Mubarak from Mehr n Mouj!

This Eid, dress in pure elegance. Enjoy *[DISCOUNT]* off your order.

Use code: *[CODE]*
Valid until: [DATE]

Shop now and let us deliver luxury to your doorstep. 💛`,
  },
  {
    label: "VIP Customer — Personal Outreach",
    channel: "whatsapp",
    text: `Assalam o Alaikum [NAME]! 🌸

As one of our valued VIP customers, we wanted to give you first access to our newest arrivals before anyone else.

Would you like us to share the collection with you? We'd love to help you find something perfect. ✨`,
  },
  {
    label: "Return Follow-up",
    channel: "whatsapp",
    text: `Assalam o Alaikum!

We're sorry your recent order didn't work out. Your feedback means everything to us.

Could you share what we could improve? We'd love to make it right. 💛

— Mehr n Mouj Team`,
  },
];

export default async function MarketingPage() {
  const supabase = await createClient();

  const [
    { data: sales },
    { data: campaigns },
    { data: customers },
  ] = await Promise.all([
    supabase.from("sales").select("channel, total, status, created_at, customer_id"),
    supabase.from("campaigns").select("*").order("created_at", { ascending: false }),
    supabase.from("customers").select("id, name, tier, phone, total_spend").order("total_spend", { ascending: false }),
  ]);

  // Channel breakdown
  const channelMap: Record<string, { orders: number; revenue: number; returned: number }> = {};
  for (const s of sales ?? []) {
    if (!channelMap[s.channel]) channelMap[s.channel] = { orders: 0, revenue: 0, returned: 0 };
    channelMap[s.channel].orders += 1;
    channelMap[s.channel].revenue += s.total;
    if (s.status === "returned") channelMap[s.channel].returned += 1;
  }

  const channelStats = Object.entries(channelMap)
    .map(([ch, v]) => ({
      channel: ch,
      label: CHANNEL_META[ch]?.label ?? ch,
      ...v,
      returnRate: v.orders > 0 ? Math.round((v.returned / v.orders) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const radarData = channelStats.map((c) => ({
    channel: CHANNEL_META[c.channel]?.label ?? c.channel,
    orders: c.orders,
    revenue: c.revenue,
  }));

  // Best channel
  const bestChannel = channelStats[0];

  // Campaign performance (active ones)
  const now = new Date();
  const activeCampaigns = (campaigns ?? []).filter((c) => {
    if (!c.is_active) return false;
    if (c.ends_at && new Date(c.ends_at) < now) return false;
    return true;
  });

  // Customer segments
  const vipCustomers = (customers ?? []).filter((c) => c.tier === "vip").slice(0, 5);
  const wholesaleCustomers = (customers ?? []).filter((c) => c.tier === "wholesale").slice(0, 5);
  const topSpenders = (customers ?? []).slice(0, 5);

  // Repeat customer rate
  const customerOrderCount: Record<string, number> = {};
  for (const s of sales ?? []) {
    if (s.customer_id) {
      customerOrderCount[s.customer_id] = (customerOrderCount[s.customer_id] ?? 0) + 1;
    }
  }
  const repeatCustomers = Object.values(customerOrderCount).filter((n) => n > 1).length;
  const totalWithAccount = Object.keys(customerOrderCount).length;
  const repeatRate = totalWithAccount > 0 ? Math.round((repeatCustomers / totalWithAccount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Marketing</h2>
        <p className="text-sm text-muted-foreground">Channel performance, campaigns & outreach templates</p>
      </div>

      {/* Top-line metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Best Channel",       value: bestChannel ? CHANNEL_META[bestChannel.channel]?.label ?? bestChannel.channel : "—", sub: bestChannel ? `${bestChannel.orders} orders` : "", icon: TrendingUp },
          { label: "Active Campaigns",   value: activeCampaigns.length.toString(), sub: `${(campaigns ?? []).length} total`, icon: Tag },
          { label: "Repeat Rate",        value: `${repeatRate}%`, sub: `${repeatCustomers} of ${totalWithAccount} linked customers`, icon: Users },
          { label: "Channels Used",      value: channelStats.length.toString(), sub: "out of 5 available", icon: Globe },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white rounded-xl border border-border p-5">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-muted-foreground">{kpi.label}</p>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">{kpi.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Channel breakdown + radar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Channel Performance
          </h3>
          {channelStats.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No sales data yet</p>
          ) : (
            <div className="space-y-3">
              {channelStats.map((ch) => {
                const meta = CHANNEL_META[ch.channel];
                const Icon = meta?.icon ?? Globe;
                const maxRev = channelStats[0].revenue;
                const barPct = maxRev > 0 ? Math.round((ch.revenue / maxRev) * 100) : 0;
                return (
                  <div key={ch.channel}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <div className="flex items-center gap-2">
                        <Icon className={cn("h-4 w-4", meta?.color ?? "text-muted-foreground")} />
                        <span className="font-medium">{ch.label}</span>
                        <span className="text-xs text-muted-foreground">{ch.orders} orders</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        {ch.returnRate > 0 && (
                          <span className="text-red-500">{ch.returnRate}% returned</span>
                        )}
                        <span className="font-semibold">{formatPKR(ch.revenue)}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#7F6440] rounded-full"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Order Distribution by Channel
          </h3>
          {radarData.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No data yet</p>
          ) : (
            <ChannelRadar data={radarData} />
          )}
        </div>
      </div>

      {/* Active campaigns */}
      {activeCampaigns.length > 0 && (
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Live Campaigns
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeCampaigns.map((c) => (
              <div key={c.id} className="rounded-lg border border-[#7F6440]/20 bg-[#7F6440]/5 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm">{c.name}</span>
                  <span className="text-xs font-bold text-[#7F6440]">
                    {c.discount_type === "percentage"
                      ? `${c.discount_value}% off`
                      : `${formatPKR(c.discount_value)} off`}
                  </span>
                </div>
                {c.code && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="rounded bg-white border border-[#7F6440]/20 font-mono text-xs px-2 py-0.5 text-[#7F6440]">
                      {c.code}
                    </span>
                    <CopyTemplateButton text={c.code} />
                  </div>
                )}
                {c.ends_at && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Expires {new Date(c.ends_at).toLocaleDateString("en-PK", {
                      day: "numeric", month: "short",
                    })}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Customer segments */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: "Top Spenders", list: topSpenders, emptyMsg: "No customers yet" },
          { title: "VIP Customers", list: vipCustomers, emptyMsg: "No VIP customers yet" },
          { title: "Wholesale Accounts", list: wholesaleCustomers, emptyMsg: "No wholesale accounts" },
        ].map((seg) => (
          <div key={seg.title} className="bg-white rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
              {seg.title}
            </h3>
            {seg.list.length === 0 ? (
              <p className="text-sm text-muted-foreground">{seg.emptyMsg}</p>
            ) : (
              <div className="space-y-3">
                {seg.list.map((c) => (
                  <div key={c.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{c.name}</p>
                      {c.phone && (
                        <p className="text-xs text-muted-foreground">{c.phone}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold">{formatPKR(c.total_spend)}</p>
                      <span className={cn(
                        "text-xs rounded-full px-2 py-0.5 capitalize",
                        c.tier === "vip" ? "bg-amber-50 text-amber-700"
                        : c.tier === "wholesale" ? "bg-blue-50 text-blue-700"
                        : "bg-gray-100 text-gray-600"
                      )}>
                        {c.tier}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Message templates */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
          Message Templates
        </h3>
        <p className="text-sm text-muted-foreground mb-5">
          Ready-to-use templates for WhatsApp and Instagram outreach. Replace bracketed placeholders before sending.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEMPLATES.map((tmpl) => {
            const meta = CHANNEL_META[tmpl.channel];
            const Icon = meta?.icon ?? MessageCircle;
            return (
              <div key={tmpl.label} className="rounded-lg border border-border p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Icon className={cn("h-4 w-4", meta?.color ?? "text-muted-foreground")} />
                    <span className="text-sm font-medium">{tmpl.label}</span>
                  </div>
                  <CopyTemplateButton text={tmpl.text} />
                </div>
                <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-sans leading-relaxed bg-muted/40 rounded-lg p-3 max-h-32 overflow-y-auto">
                  {tmpl.text}
                </pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
