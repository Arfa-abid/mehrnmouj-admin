"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sku: z.string().min(1, "SKU is required"),
  category: z.string().optional(),
  cost_price: z.coerce.number().min(0),
  retail_price: z.coerce.number().min(0),
  stock: z.coerce.number().int().min(0),
  low_stock_threshold: z.coerce.number().int().min(0).default(5),
  description: z.string().optional(),
});

const StockAdjSchema = z.object({
  product_id: z.string().uuid(),
  quantity_change: z.coerce.number().int(),
  reason: z.enum(["sale", "return", "damage", "manual", "purchase"]),
  notes: z.string().optional(),
});

export type FormState = { error?: string; success?: boolean };

export async function createProduct(prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = ProductSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Convert PKR to paisa
  const { cost_price, retail_price, ...rest } = parsed.data;
  const { error } = await supabase.from("products").insert({
    ...rest,
    cost_price: Math.round(cost_price * 100),
    retail_price: Math.round(retail_price * 100),
  });

  if (error) return { error: error.message };
  revalidatePath("/inventory");
  return { success: true };
}

export async function updateProduct(id: string, prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = ProductSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { cost_price, retail_price, ...rest } = parsed.data;
  const { error } = await supabase.from("products").update({
    ...rest,
    cost_price: Math.round(cost_price * 100),
    retail_price: Math.round(retail_price * 100),
  }).eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/inventory");
  return { success: true };
}

export async function adjustStock(prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = StockAdjSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("stock_adjustments").insert({
    ...parsed.data,
    created_by: user?.id,
  });

  if (error) return { error: error.message };
  revalidatePath("/inventory");
  return { success: true };
}

export async function toggleProductActive(id: string, is_active: boolean): Promise<void> {
  const supabase = await createClient();
  await supabase.from("products").update({ is_active }).eq("id", id);
  revalidatePath("/inventory");
}
