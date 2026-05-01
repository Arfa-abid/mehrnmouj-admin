"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const CustomerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  tier: z.enum(["regular", "vip", "wholesale"]).default("regular"),
  notes: z.string().optional(),
});

export type FormState = { error?: string; success?: boolean };

export async function createCustomer(prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = CustomerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from("customers").insert({
    ...parsed.data,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/customers");
  return { success: true };
}

export async function updateCustomer(id: string, prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = CustomerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from("customers").update({
    ...parsed.data,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
  }).eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/customers");
  revalidatePath(`/customers/${id}`);
  return { success: true };
}
