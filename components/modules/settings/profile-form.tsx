"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { updateProfile, ProfileFormState } from "@/app/(dashboard)/settings/actions";
import { CheckCircle2 } from "lucide-react";

export function ProfileForm({ currentName }: { currentName: string }) {
  const [state, action, isPending] = useActionState<ProfileFormState, FormData>(
    updateProfile,
    {}
  );

  return (
    <form action={action} className="space-y-4 max-w-sm">
      <div>
        <label className="text-sm font-medium block mb-1">Display Name</label>
        <input
          name="name"
          defaultValue={currentName}
          placeholder="Your name"
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7F6440]/30"
          required
        />
      </div>

      {state.error && <p className="text-sm text-red-500">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-emerald-600 flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4" /> Name updated successfully.
        </p>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="bg-[#7F6440] hover:bg-[#6b5436] text-white"
      >
        {isPending ? "Saving…" : "Save Changes"}
      </Button>
    </form>
  );
}
