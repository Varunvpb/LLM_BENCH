import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(date: string): string {
  return new Date(date).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

import { getUsdToInrRate } from "@/lib/config";

/** Convert USD amount (from API pricing) to INR */
export function convertUsdToInr(amountUsd: number): number {
  return amountUsd * getUsdToInrRate();
}

export function formatCurrency(amountUsd: number): string {
  const amountInr = convertUsdToInr(amountUsd);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: amountInr < 1 ? 4 : 2,
    maximumFractionDigits: amountInr < 1 ? 4 : 2,
  }).format(amountInr);
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
