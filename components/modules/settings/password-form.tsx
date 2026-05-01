"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { changePassword, PasswordFormState } from "@/app/(dashboard)/settings/actions";
import { CheckCircle2 } from "lucide-react";

export function PasswordForm() {
  const [state, action, isPending] = useActionState<PasswordFormState, FormData>(
    changePassword,
    {}
  );

  return (
    <form action={action} className="space-y-4 max-w-sm">
      <div>
        <label className="text-sm font-medium block mb-1">New Password</label>
        <input
          name="password"
          type="password"
          placeholder="At least 8 characters"
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          required
        />
      </div>

      <div>
        <label className="text-sm font-medium block mb-1">Confirm Password</label>
        <input
          name="confirm"
          type="password"
          placeholder="Repeat new password"
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          required
        />
      </div>

      {state.error && <p className="text-sm text-red-500">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-emerald-600 flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4" /> Password changed successfully.
        </p>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="bg-[#2B4A6B] hover:bg-[#243f5c] text-white"
      >
        {isPending ? "Updating…" : "Change Password"}
      </Button>
    </form>
  );
}
