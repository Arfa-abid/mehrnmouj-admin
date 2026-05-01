"use client";

import { useTransition } from "react";
import { updateMemberRole } from "@/app/(dashboard)/settings/actions";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

type Role = "owner" | "manager" | "staff";

interface Member {
  id: string;
  name: string;
  role: Role;
  created_at: string;
}

const ROLE_BADGE: Record<Role, string> = {
  owner:   "bg-amber-50 text-amber-700 border-amber-200",
  manager: "bg-blue-50 text-blue-700 border-blue-200",
  staff:   "bg-gray-100 text-gray-600 border-gray-200",
};

const ROLE_PERMISSIONS: Record<Role, string[]> = {
  owner:   ["Full access", "Manage team", "View P&L", "Delete records"],
  manager: ["Manage inventory", "Process orders", "View analytics", "Manage customers"],
  staff:   ["View inventory", "Process sales", "View orders"],
};

export function TeamMemberRow({
  member,
  isCurrentUser,
  isOwner,
}: {
  member: Member;
  isCurrentUser: boolean;
  isOwner: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  function handleRoleChange(role: Role) {
    startTransition(async () => {
      await updateMemberRole(member.id, role);
    });
  }

  const initials = member.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <tr className="hover:bg-muted/30 transition-colors">
      <td className="py-3 pr-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-[#2B4A6B] text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div>
            <p className="font-medium text-sm">
              {member.name}
              {isCurrentUser && (
                <span className="ml-2 text-xs text-muted-foreground font-normal">(you)</span>
              )}
            </p>
            <p className="text-xs text-muted-foreground">Joined {formatDate(member.created_at)}</p>
          </div>
        </div>
      </td>

      <td className="py-3 pr-4">
        <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", ROLE_BADGE[member.role])}>
          {member.role}
        </span>
      </td>

      <td className="py-3 pr-4">
        <div className="flex flex-wrap gap-1">
          {ROLE_PERMISSIONS[member.role].map((p) => (
            <span key={p} className="text-xs text-muted-foreground bg-muted rounded px-1.5 py-0.5">
              {p}
            </span>
          ))}
        </div>
      </td>

      <td className="py-3">
        {/* Only owner can change roles, and can't demote themselves */}
        {isOwner && !isCurrentUser ? (
          <select
            value={member.role}
            disabled={isPending}
            onChange={(e) => handleRoleChange(e.target.value as Role)}
            className="rounded-lg border border-border px-2.5 py-1.5 text-xs bg-white outline-none focus:ring-2 focus:ring-[#7F6440]/30 disabled:opacity-50"
          >
            <option value="owner">Owner</option>
            <option value="manager">Manager</option>
            <option value="staff">Staff</option>
          </select>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>
    </tr>
  );
}
