"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const DispatchSchema = z.object({
  id: z.string().uuid(),
  courier: z.string().min(1, "Courier name is required"),
  tracking_number: z.string().optional(),
});

export type DispatchState = { error?: string; success?: boolean };

export async function dispatchOrder(
  prev: DispatchState,
  formData: FormData
): Promise<DispatchState> {
  const parsed = DispatchSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { id, courier, tracking_number } = parsed.data;

  const supabase = await createClient();

  const { error } = await supabase
    .from("sales")
    .update({
      status: "dispatched",
      courier,
      tracking_number: tracking_number || null,
      dispatched_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/orders");
  revalidatePath(`/sales/${id}`);
  return { success: true };
}

export async function markDelivered(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("sales")
    .update({ status: "delivered" })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/orders");
  revalidatePath(`/sales/${id}`);
  return {};
}

export async function confirmOrder(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("sales")
    .update({ status: "confirmed" })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/orders");
  revalidatePath(`/sales/${id}`);
  return {};
}
