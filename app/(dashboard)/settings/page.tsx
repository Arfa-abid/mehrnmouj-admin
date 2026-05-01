import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/modules/settings/profile-form";
import { PasswordForm } from "@/components/modules/settings/password-form";
import { TeamMemberRow } from "@/components/modules/settings/team-member-row";
import { Shield, User, Lock, Users, Info } from "lucide-react";

export const revalidate = 0;

const ROLE_DESCRIPTIONS: Record<string, { label: string; desc: string; perms: string[] }> = {
  owner: {
    label: "Owner",
    desc: "Full unrestricted access to all features and data.",
    perms: ["All modules", "Team management", "P&L & Analytics", "Delete any record"],
  },
  manager: {
    label: "Manager",
    desc: "Can manage day-to-day operations but cannot access financials or team settings.",
    perms: ["Inventory", "Sales & Orders", "Customers", "Suppliers", "Expenses"],
  },
  staff: {
    label: "Staff",
    desc: "Limited to operational tasks — can view and process but not manage.",
    perms: ["View inventory", "Process sales", "View orders"],
  },
};

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const { data: allMembers } = await supabase
    .from("profiles")
    .select("id, name, role, created_at")
    .order("created_at", { ascending: true });

  const isOwner = profile?.role === "owner";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Settings</h2>
        <p className="text-sm text-muted-foreground">Manage your account and team</p>
      </div>

      {/* My Account */}
      <div className="bg-white rounded-xl border border-border p-5 space-y-6">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">My Account</h3>
        </div>

        {/* Current info */}
        <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/40">
          <div className="h-12 w-12 rounded-full bg-[#2B4A6B] text-white text-sm font-semibold flex items-center justify-center shrink-0">
            {(profile?.name ?? user?.email ?? "?")
              .split(" ")
              .map((w: string) => w[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)}
          </div>
          <div>
            <p className="font-semibold">{profile?.name ?? "—"}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <span className={`inline-flex mt-1 items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize
              ${profile?.role === "owner" ? "bg-amber-50 text-amber-700 border-amber-200"
              : profile?.role === "manager" ? "bg-blue-50 text-blue-700 border-blue-200"
              : "bg-gray-100 text-gray-600 border-gray-200"}`}>
              {profile?.role ?? "staff"}
            </span>
          </div>
        </div>

        <div className="border-t border-border pt-5">
          <p className="text-sm font-medium mb-4">Update Display Name</p>
          <ProfileForm currentName={profile?.name ?? ""} />
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl border border-border p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Password</h3>
        </div>
        <PasswordForm />
      </div>

      {/* Team */}
      <div className="bg-white rounded-xl border border-border p-5 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Team</h3>
          </div>
          <span className="text-sm text-muted-foreground">{allMembers?.length ?? 0} member{(allMembers?.length ?? 0) !== 1 ? "s" : ""}</span>
        </div>

        {!isOwner && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-sm text-amber-700">
            <Info className="h-4 w-4 mt-0.5 shrink-0" />
            Only owners can change team member roles.
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Member", "Role", "Permissions", "Change Role"].map((h) => (
                  <th key={h} className="pb-3 text-left font-medium text-muted-foreground pr-4 last:pr-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(allMembers ?? []).map((member) => (
                <TeamMemberRow
                  key={member.id}
                  member={member}
                  isCurrentUser={member.id === user!.id}
                  isOwner={isOwner}
                />
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-muted-foreground pt-1">
          New team members are added when they sign up via the login page. Their role defaults to <strong>staff</strong>.
        </p>
      </div>

      {/* Role reference */}
      <div className="bg-white rounded-xl border border-border p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Role Reference</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(ROLE_DESCRIPTIONS).map(([role, info]) => (
            <div key={role} className={`rounded-lg border p-4 ${
              role === "owner"   ? "border-amber-200 bg-amber-50" :
              role === "manager" ? "border-blue-200 bg-blue-50" :
                                   "border-gray-200 bg-gray-50"
            }`}>
              <p className="font-semibold text-sm mb-1">{info.label}</p>
              <p className="text-xs text-muted-foreground mb-3">{info.desc}</p>
              <ul className="space-y-1">
                {info.perms.map((p) => (
                  <li key={p} className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-current shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* App info */}
      <div className="rounded-xl border border-border bg-white p-5">
        <div className="flex items-center gap-2 mb-4">
          <Info className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">About</h3>
        </div>
        <dl className="space-y-2 text-sm">
          {[
            { label: "Brand",   value: "Mehr n Mouj — مہر و موج" },
            { label: "Version", value: "Admin Panel v0.1" },
            { label: "Stack",   value: "Next.js 16 · Supabase · shadcn/ui" },
            { label: "Region",  value: "ap-south-1 (Mumbai)" },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
