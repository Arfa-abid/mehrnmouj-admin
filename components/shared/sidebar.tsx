"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Truck,
  ClipboardList,
  Receipt,
  BarChart2,
  TrendingUp,
  Tag,
  Megaphone,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

const navItems = [
  { label: "Overview",   href: "/overview",    icon: LayoutDashboard },
  { label: "Inventory",  href: "/inventory",   icon: Package },
  { label: "Sales",      href: "/sales",       icon: ShoppingCart },
  { label: "Customers",  href: "/customers",   icon: Users },
  { label: "Suppliers",  href: "/suppliers",   icon: Truck },
  { label: "Orders",     href: "/orders",      icon: ClipboardList },
  { label: "Expenses",   href: "/expenses",    icon: Receipt },
  { label: "Analytics",  href: "/analytics",   icon: BarChart2 },
  { label: "P&L",        href: "/profit-loss", icon: TrendingUp },
  { label: "Pricing",    href: "/pricing",     icon: Tag },
  { label: "Marketing",  href: "/marketing",   icon: Megaphone },
  { label: "Settings",   href: "/settings",    icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-[#2B4A6B] shrink-0">
      {/* Brand */}
      <div className="flex flex-col items-center gap-1 px-6 py-6 border-b border-white/10">
        <span className="text-2xl font-serif text-[#C9A96E] tracking-wide">مہر و موج</span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">Mehr n Mouj</span>
      </div>

      {/* Nav */}
      <ScrollArea className="flex-1 py-4">
        <nav className="px-3 space-y-0.5">
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#C9A96E]/20 text-[#C9A96E]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Footer label */}
      <div className="px-6 py-4 border-t border-white/10">
        <p className="text-[10px] text-white/30 text-center">Admin Panel v0.1</p>
      </div>
    </aside>
  );
}
