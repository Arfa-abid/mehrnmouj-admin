"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// ─── Update own profile name ──────────────────────────────────────────────────
const ProfileSchema = z.object({
  name: z.string().min(1, "Name is required").max(80),
});

export type ProfileFormState = { error?: string; success?: boolean };

export async function updateProfile(
  prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const parsed = ProfileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("profiles")
    .update({ name: parsed.data.name })
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/settings");
  revalidatePath("/", "layout"); // refresh header initials
  return { success: true };
}

// ─── Update team member role (owner only) ─────────────────────────────────────
export async function updateMemberRole(
  memberId: string,
  role: "owner" | "manager" | "staff"
): Promise<{ error?: string }> {
  const supabase = await createClient();

  // Verify caller is owner
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: caller } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (caller?.role !== "owner") return { error: "Only owners can change roles" };

  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", memberId);

  if (error) return { error: error.message };

  revalidatePath("/settings");
  return {};
}

// ─── Change password ──────────────────────────────────────────────────────────
const PasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm:  z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Passwords do not match", path: ["confirm"] });

export type PasswordFormState = { error?: string; success?: boolean };

export async function changePassword(
  prev: PasswordFormState,
  formData: FormData
): Promise<PasswordFormState> {
  const parsed = PasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) return { error: error.message };
  return { success: true };
}
