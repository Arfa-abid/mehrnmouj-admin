import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format paisa (integer) as PKR currency string */
export function formatPKR(paisa: number): string {
  return "PKR " + (paisa / 100).toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
}

/** Format a UTC date string in Asia/Karachi timezone */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PK", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}
