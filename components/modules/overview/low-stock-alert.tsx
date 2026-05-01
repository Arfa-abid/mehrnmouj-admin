import Link from "next/link";
import { AlertTriangle } from "lucide-react";

interface LowStockItem {
  id: string;
  name: string;
  sku: string;
  stock: number;
  low_stock_threshold: number;
}

export function LowStockAlert({ items }: { items: LowStockItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-amber-800">
            {items.length} item{items.length > 1 ? "s" : ""} low on stock
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {items.slice(0, 6).map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 border border-amber-200"
              >
                {item.name}
                <span className="font-bold">{item.stock}</span>
                <span className="text-amber-600">/ {item.low_stock_threshold}</span>
              </span>
            ))}
            {items.length > 6 && (
              <span className="text-xs text-amber-600 self-center">+{items.length - 6} more</span>
            )}
          </div>
        </div>
        <Link
          href="/inventory"
          className="shrink-0 text-xs font-medium text-amber-700 hover:underline"
        >
          View all →
        </Link>
      </div>
    </div>
  );
}
