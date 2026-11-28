import Image from "next/image";
import Link from "next/link";
import { FinishList } from "@/components/finish-swatch";
import { productHref } from "@/lib/format";
import type { Finish } from "@/lib/schema";

export type CardProduct = {
  sku: string;
  slug: string;
  name: string;
  subLabel: string;
  image: string | null;
  glass: string | null;
  material: string | null;
};

/** Client- and server-safe product tile (finishes resolved by caller). */
export function ProductCard({ p, finishes, priority }: { p: CardProduct; finishes: Finish[]; priority?: boolean }) {
  return (
    <Link
      href={productHref(p.slug)}
      className="group flex flex-col overflow-hidden rounded-md border bg-card transition-shadow hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] bg-surface">
        {p.image ? (
          <Image
            src={p.image}
            alt={p.name}
            fill
            priority={priority}
            sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
            className="object-contain p-[8%] mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-2xl text-muted-foreground/60">{p.sku}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 border-t p-3">
        <span className="spec-value text-xs text-primary">{p.sku}</span>
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold">{p.name}</h3>
        <span className="text-xs text-muted-foreground">{p.subLabel}</span>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5">
          <FinishList finishes={finishes} />
          <span className="spec-value text-[11px] text-muted-foreground">{p.glass ?? p.material ?? ""}</span>
        </div>
      </div>
    </Link>
  );
}
