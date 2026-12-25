"use client";

import { useState } from "react";
import { FinishDot } from "@/components/finish-swatch";
import { WhatsAppIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inquiryText } from "@/lib/format";
import type { Finish } from "@/lib/schema";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Finish picker + quantity -> pre-filled WhatsApp bulk inquiry (SKU + finish + qty + URL). */
export function InquiryPanel({ sku, name, url, finishes }: { sku: string; name: string; url: string; finishes: Finish[] }) {
  const [finish, setFinish] = useState<Finish | null>(finishes[0] ?? null);
  const [qty, setQty] = useState("");
  const href = whatsappLink(inquiryText({ sku, name, finish: finish?.label, qty: qty ? `${qty} pcs` : undefined, url }));
  return (
    <div className="space-y-5">
      {finishes.length > 0 && (
        <fieldset>
          <legend className="eyebrow mb-3">
            Finish{finish && <span className="ml-2 font-normal tracking-normal normal-case text-foreground">— {finish.label}</span>}
          </legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {finishes.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={finish?.id === f.id}
                onClick={() => setFinish(f)}
                className={cn(
                  "flex items-center gap-2 rounded-sm border px-2.5 py-1.5 text-sm transition-colors hover:border-foreground/40",
                  finish?.id === f.id && "border-primary ring-1 ring-primary",
                )}
              >
                <FinishDot finish={f} size={16} />
                {f.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-36">
          <Label htmlFor="qty" className="eyebrow mb-2 block">Quantity</Label>
          <Input id="qty" inputMode="numeric" placeholder="e.g. 100" value={qty} onChange={(e) => setQty(e.target.value.replace(/[^\d]/g, ""))} className="h-11 font-mono" />
        </div>
        <Button asChild size="lg" className="h-11 flex-1 bg-whatsapp text-white hover:bg-whatsapp-hover">
          <a href={href} target="_blank" rel="noopener">
            <WhatsAppIcon className="size-5" /> WhatsApp bulk inquiry
          </a>
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Opens WhatsApp with SKU {sku}{finish ? `, ${finish.label}` : ""} and quantity pre-filled. Dealer pricing on request.</p>
    </div>
  );
}
