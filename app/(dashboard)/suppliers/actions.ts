"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const SupplierSchema = z.object({
  name:          z.string().min(1, "Name is required"),
  category:      z.string().optional(),
  contact_name:  z.string().optional(),
  phone:         z.string().optional(),
  email:         z.string().email("Invalid email").optional().or(z.literal("")),
  payment_terms: z.string().optional(),
  rating:        z.coerce.number().int().min(1).max(5).optional(),
  notes:         z.string().optional(),
});

const POSchema = z.object({
  supplier_id: z.string().uuid(),
  due_date:    z.string().optional(),
  notes:       z.string().optional(),
  items:       z.string().transform((s) => JSON.parse(s)).pipe(
    z.array(z.object({
      product_id: z.string().uuid(),
      name:       z.string(),
      qty:        z.coerce.number().int().min(1),
      unit_price: z.coerce.number().int().min(0),
    }))
  ),
});

export type FormState = { error?: string; success?: boolean };

export async function createSupplier(prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = SupplierSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from("suppliers").insert({
    ...parsed.data,
    email:  parsed.data.email  || null,
    phone:  parsed.data.phone  || null,
    rating: parsed.data.rating || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/suppliers");
  return { success: true };
}

export async function updateSupplier(id: string, prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = SupplierSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from("suppliers").update({
    ...parsed.data,
    email:  parsed.data.email  || null,
    phone:  parsed.data.phone  || null,
    rating: parsed.data.rating || null,
  }).eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/suppliers");
  revalidatePath(`/suppliers/${id}`);
  return { success: true };
}

export async function createPO(prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = POSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const total = parsed.data.items.reduce((s, i) => s + i.qty * i.unit_price, 0);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("purchase_orders").insert({
    supplier_id: parsed.data.supplier_id,
    items:       parsed.data.items,
    total,
    due_date:    parsed.data.due_date || null,
    notes:       parsed.data.notes   || null,
    po_number:   "",
    created_by:  user?.id,
  });

  if (error) return { error: error.message };
  revalidatePath(`/suppliers/${parsed.data.supplier_id}`);
  return { success: true };
}

export async function updatePOStatus(
  id: string,
  supplierId: string,
  status: "draft" | "sent" | "confirmed" | "received" | "cancelled"
): Promise<void> {
  const supabase = await createClient();
  await supabase.from("purchase_orders").update({ status }).eq("id", id);

  // On received: add stock for each item
  if (status === "received") {
    const { data: po } = await supabase
      .from("purchase_orders")
      .select("items")
      .eq("id", id)
      .single();

    const items = (po?.items ?? []) as { product_id: string; qty: number }[];
    for (const item of items) {
      await supabase.from("stock_adjustments").insert({
        product_id:      item.product_id,
        quantity_change: item.qty,
        reason:          "purchase",
        reference_id:    id,
      });
    }
  }

  revalidatePath(`/suppliers/${supplierId}`);
}
