"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const ExpenseSchema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  date: z.string().min(1, "Date is required"),
  description: z.string().optional(),
  vendor_id: z.string().uuid().optional().or(z.literal("")),
});

export type ExpenseFormState = { error?: string };

export async function createExpense(
  prev: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const parsed = ExpenseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { amount, category, date, description, vendor_id } = parsed.data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("expenses").insert({
    amount: Math.round(amount * 100), // store as paisa
    category,
    date,
    description: description || null,
    vendor_id: vendor_id || null,
    created_by: user?.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/expenses");
  return {};
}

export async function updateExpense(
  id: string,
  prev: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const parsed = ExpenseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { amount, category, date, description, vendor_id } = parsed.data;

  const supabase = await createClient();

  const { error } = await supabase
    .from("expenses")
    .update({
      amount: Math.round(amount * 100),
      category,
      date,
      description: description || null,
      vendor_id: vendor_id || null,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/expenses");
  return {};
}

export async function deleteExpense(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/expenses");
  return {};
}
