/** Client-safe formatting helpers (no fs). */
import { site } from "./site";
import type { Product } from "./schema";

export type Range = { min: number; max: number } | null | undefined;

export function glassLabel(r: Range) {
  if (!r) return null;
  return r.min === r.max ? `${r.min} mm` : `${r.min}–${r.max} mm`;
}

export function inr(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export function priceVisible(p: Pick<Product, "show_price" | "price_inr">) {
  return site.showPrices && p.show_price && p.price_inr != null;
}

export const productHref = (slug: string) => `/products/${slug}`;

/** Pre-filled WhatsApp bulk inquiry text. */
export function inquiryText(o: { sku: string; name: string; finish?: string; qty?: string; url?: string }) {
  return [
    `Hello ${site.shortName}, I'd like a bulk quote:`,
    `• SKU: ${o.sku}`,
    `• Product: ${o.name}`,
    o.finish ? `• Finish: ${o.finish}` : null,
    o.qty ? `• Quantity: ${o.qty}` : null,
    o.url ? `• Link: ${o.url}` : null,
    "Please share price, availability and lead time.",
  ]
    .filter(Boolean)
    .join("\n");
}
