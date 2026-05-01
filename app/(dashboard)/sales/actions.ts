"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const LineItemSchema = z.object({
  product_id: z.string().uuid(),
  name: z.string(),
  qty: z.coerce.number().int().min(1),
  unit_price: z.coerce.number().int().min(0), // paisa
});

const CreateSaleSchema = z.object({
  customer_id: z.string().uuid().optional().or(z.literal("")),
  channel: z.enum(["instagram_dm", "whatsapp", "website", "walk_in", "wholesale"]),
  discount: z.coerce.number().int().min(0).default(0),
  notes: z.string().optional(),
  items: z.string().transform((s) => JSON.parse(s)).pipe(z.array(LineItemSchema)),
});

export type FormState = { error?: string };

export async function createSale(prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = CreateSaleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { customer_id, channel, discount, notes, items } = parsed.data;

  const subtotal = items.reduce((s, i) => s + i.qty * i.unit_price, 0);
  const total = Math.max(0, subtotal - discount);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: sale, error } = await supabase
    .from("sales")
    .insert({
      customer_id: customer_id || null,
      channel,
      items,
      subtotal,
      discount,
      total,
      notes: notes || null,
      order_number: "",
      created_by: user?.id,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/sales");
  redirect(`/sales/${sale.id}`);
}

export async function updateSaleStatus(
  id: string,
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "returned"
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { data: sale } = await supabase
    .from("sales")
    .select("status, items, customer_id")
    .eq("id", id)
    .single();

  if (!sale) return { error: "Sale not found" };

  const { error } = await supabase
    .from("sales")
    .update({ status })
    .eq("id", id);

  if (error) return { error: error.message };

  // On return: reduce stock and log expense for refund
  if (status === "returned" && sale.status !== "returned") {
    const items = sale.items as { product_id: string; qty: number; name: string; unit_price: number }[];
    for (const item of items) {
      await supabase.from("stock_adjustments").insert({
        product_id: item.product_id,
        quantity_change: item.qty,
        reason: "return",
        reference_id: id,
        notes: `Return for sale ${id}`,
      });
    }
  }

  revalidatePath(`/sales/${id}`);
  revalidatePath("/sales");
  return {};
}
