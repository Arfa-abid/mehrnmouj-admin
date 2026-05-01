import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/shared/sidebar";
import { Header } from "@/components/shared/header";

const pageTitles: Record<string, string> = {
  "/overview":    "Overview",
  "/inventory":   "Inventory",
  "/sales":       "Sales",
  "/customers":   "Customers",
  "/suppliers":   "Suppliers",
  "/orders":      "Orders",
  "/expenses":    "Expenses",
  "/analytics":   "Analytics",
  "/profit-loss": "Profit & Loss",
  "/pricing":     "Pricing",
  "/marketing":   "Marketing",
  "/settings":    "Settings",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", user.id)
    .single();

  return (
    <div className="flex min-h-screen bg-[#F7F4F0]">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <Header
          userEmail={user.email ?? ""}
          userName={profile?.name ?? ""}
          pageTitle="Dashboard"
        />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
