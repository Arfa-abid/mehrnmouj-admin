"use client";

import { useState, useTransition } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductForm } from "./product-form";
import { StockAdjustModal } from "./stock-adjust-modal";
import { updateProduct, toggleProductActive } from "@/app/(dashboard)/inventory/actions";
import { formatPKR } from "@/lib/utils";
import { Pencil, SlidersHorizontal, Power } from "lucide-react";
import { cn } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string | null;
  cost_price: number;
  retail_price: number;
  stock: number;
  low_stock_threshold: number;
  description: string | null;
  is_active: boolean;
}

export function ProductTable({ products }: { products: Product[] }) {
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [, startTransition] = useTransition();

  function handleToggle(product: Product) {
    startTransition(() => {
      toggleProductActive(product.id, !product.is_active);
    });
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-muted-foreground">No products yet. Add your first product.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {["SKU", "Name", "Category", "Stock", "Retail Price", "Status", ""].map((h) => (
                <th key={h} className={cn("pb-3 text-left font-medium text-muted-foreground", h === "" && "text-right")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((p) => {
              const isLow = p.stock <= p.low_stock_threshold;
              return (
                <tr key={p.id} className={cn("hover:bg-muted/30 transition-colors", !p.is_active && "opacity-50")}>
                  <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">{p.sku}</td>
                  <td className="py-3 pr-4 font-medium">{p.name}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{p.category ?? "—"}</td>
                  <td className="py-3 pr-4">
                    <span className={cn("font-semibold", isLow ? "text-amber-600" : "text-foreground")}>
                      {p.stock}
                    </span>
                    {isLow && (
                      <span className="ml-1.5 inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                        low
                      </span>
                    )}
                    <span className="text-muted-foreground text-xs ml-1">/ {p.low_stock_threshold}</span>
                  </td>
                  <td className="py-3 pr-4">{formatPKR(p.retail_price)}</td>
                  <td className="py-3 pr-4">
                    <span className={cn(
                      "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border",
                      p.is_active
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-gray-100 text-gray-500 border-gray-200"
                    )}>
                      {p.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setAdjustProduct(p)} title="Adjust stock">
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditProduct(p)} title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleToggle(p)} title="Toggle active">
                        <Power className={cn("h-3.5 w-3.5", p.is_active ? "text-emerald-600" : "text-gray-400")} />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit sheet */}
      <Sheet open={!!editProduct} onOpenChange={(open) => { if (!open) setEditProduct(null); }}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Product</SheetTitle>
          </SheetHeader>
          <div className="mt-6">
            {editProduct && (
              <ProductForm
                action={updateProduct.bind(null, editProduct.id)}
                product={editProduct}
                onSuccess={() => setEditProduct(null)}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Stock adjust modal */}
      <StockAdjustModal
        product={adjustProduct}
        onClose={() => setAdjustProduct(null)}
      />
    </>
  );
}
