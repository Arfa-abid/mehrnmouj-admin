"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const CampaignSchema = z.object({
  name: z.string().min(1, "Name is required"),
  code: z.string().optional().transform((v) => v?.trim().toUpperCase() || null),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.coerce.number().positive("Discount value must be greater than 0"),
  max_discount: z.coerce.number().optional().transform((v) => (v && v > 0 ? Math.round(v * 100) : null)),
  min_order_amount: z.coerce.number().optional().transform((v) => (v && v > 0 ? Math.round(v * 100) : null)),
  starts_at: z.string().optional().transform((v) => v || null),
  ends_at: z.string().optional().transform((v) => v || null),
  is_active: z.coerce.boolean().default(true),
});

export type CampaignFormState = { error?: string };

export async function createCampaign(
  prev: CampaignFormState,
  formData: FormData
): Promise<CampaignFormState> {
  const raw = Object.fromEntries(formData);
  // checkbox: only present when checked
  raw.is_active = formData.get("is_active") ? "true" : "false";

  const parsed = CampaignSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const data = parsed.data;

  // For fixed discounts store as paisa; percentage stored as-is (e.g. 10 = 10%)
  const discount_value =
    data.discount_type === "fixed"
      ? Math.round(data.discount_value * 100)
      : data.discount_value; // percentage: store as number like 10, 15, 20

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("campaigns").insert({
    name: data.name,
    code: data.code,
    discount_type: data.discount_type,
    discount_value,
    max_discount: data.max_discount,
    min_order_amount: data.min_order_amount,
    starts_at: data.starts_at,
    ends_at: data.ends_at,
    is_active: data.is_active,
    created_by: user?.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/pricing");
  return {};
}

export async function updateCampaign(
  id: string,
  prev: CampaignFormState,
  formData: FormData
): Promise<CampaignFormState> {
  const raw = Object.fromEntries(formData);
  raw.is_active = formData.get("is_active") ? "true" : "false";

  const parsed = CampaignSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const data = parsed.data;

  const discount_value =
    data.discount_type === "fixed"
      ? Math.round(data.discount_value * 100)
      : data.discount_value;

  const supabase = await createClient();

  const { error } = await supabase
    .from("campaigns")
    .update({
      name: data.name,
      code: data.code,
      discount_type: data.discount_type,
      discount_value,
      max_discount: data.max_discount,
      min_order_amount: data.min_order_amount,
      starts_at: data.starts_at,
      ends_at: data.ends_at,
      is_active: data.is_active,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/pricing");
  return {};
}

export async function toggleCampaign(id: string, is_active: boolean): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("campaigns")
    .update({ is_active })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/pricing");
  return {};
}
