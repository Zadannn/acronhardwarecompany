"use client";

import Fuse from "fuse.js";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { FinishDot } from "@/components/finish-swatch";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { ProductSummary } from "@/lib/catalog";
import type { Finish } from "@/lib/schema";

type Facet = "category" | "sub" | "finish" | "glass" | "material";
type Sel = Record<Facet, string[]>;
const EMPTY: Sel = { category: [], sub: [], finish: [], glass: [], material: [] };

type Props = {
  products: ProductSummary[];
  finishes: Finish[];
  categories: { id: string; label: string; blurb?: string; image?: string; subs: { id: string; label: string }[] }[];
};

function readParams(sp: URLSearchParams): { sel: Sel; q: string } {
  const get = (k: string) => sp.get(k)?.split(",").filter(Boolean) ?? [];
  return { sel: { category: get("category"), sub: get("sub"), finish: get("finish"), glass: get("glass"), material: get("material") }, q: sp.get("q") ?? "" };
}

export function ProductBrowser({ products, finishes, categories }: Props) {
  const sp = useSearchParams();
  const spKey = sp.toString();
  const [sel, setSel] = useState<Sel>(() => readParams(new URLSearchParams(spKey)).sel);
  const [q, setQ] = useState(() => readParams(new URLSearchParams(spKey)).q);
  // Header/footer/home links change only the query string: re-sync filters when the URL changes
  // (our own replaceState writes produce the same values, so this is a no-op for in-page edits).
  const [seenKey, setSeenKey] = useState(spKey);
  if (spKey !== seenKey) {
    const next = readParams(new URLSearchParams(spKey));
    setSeenKey(spKey);
    setSel(next.sel);
    setQ(next.q);
  }
  const finMap = useMemo(() => new Map(finishes.map((f) => [f.id, f])), [finishes]);

  const fuse = useMemo(
    () =>
      new Fuse(products, {
        keys: [
          { name: "sku", weight: 3 },
          { name: "name", weight: 2 },
          { name: "subLabel", weight: 1 },
          { name: "categoryLabel", weight: 0.5 },
          { name: "features", weight: 0.4 },
        ],
        threshold: 0.33,
        ignoreLocation: true,
      }),
    [products],
  );

  const sync = useCallback((next: Sel, nextQ: string) => {
    const u = new URLSearchParams();
    (Object.keys(next) as Facet[]).forEach((k) => next[k].length && u.set(k, next[k].join(",")));
    if (nextQ) u.set("q", nextQ);
    const qs = u.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, []);

  const toggle = (facet: Facet, v: string) => {
    const cur = sel[facet];
    const next = { ...sel, [facet]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
    if (facet === "category") next.sub = next.sub.filter((s) => next.category.length === 0 || categories.some((c) => next.category.includes(c.id) && c.subs.some((x) => x.id === s)));
    setSel(next);
    sync(next, q);
  };
  const clear = () => {
    setSel(EMPTY);
    setQ("");
    sync(EMPTY, "");
  };

  const val = (p: ProductSummary, f: Facet): string[] =>
    f === "category" ? [p.category] : f === "sub" ? [`${p.category}/${p.sub}`] : f === "finish" ? p.finishes : f === "glass" ? (p.glass ? [p.glass] : []) : p.material ? [p.material] : [];

  const searched = useMemo(() => (q.trim() ? fuse.search(q.trim()).map((r) => r.item) : products), [q, fuse, products]);
  const matches = (p: ProductSummary, except?: Facet) =>
    (Object.keys(sel) as Facet[]).every((f) => f === except || sel[f].length === 0 || val(p, f).some((v) => sel[f].includes(v)));
  const results = searched.filter((p) => matches(p));
  const count = (f: Facet, v: string) => searched.filter((p) => matches(p, f) && val(p, f).includes(v)).length;

  const distinct = (f: Facet) => [...new Set(products.flatMap((p) => val(p, f)))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const activeCount = Object.values(sel).reduce((n, a) => n + a.length, 0);

  const facets = (
    <div className="space-y-7">
      <FacetGroup title="Category">
        {categories.map((c) => (
          <FacetRow key={c.id} label={c.label} n={count("category", c.id)} checked={sel.category.includes(c.id)} onChange={() => toggle("category", c.id)} />
        ))}
      </FacetGroup>
      <FacetGroup title="Sub-category">
        {categories
          .filter((c) => sel.category.length === 0 || sel.category.includes(c.id))
          .flatMap((c) => c.subs.map((s) => ({ key: `${c.id}/${s.id}`, label: s.label })))
          .map((s) => {
            const n = count("sub", s.key);
            return n || sel.sub.includes(s.key) ? <FacetRow key={s.key} label={s.label} n={n} checked={sel.sub.includes(s.key)} onChange={() => toggle("sub", s.key)} /> : null;
          })}
      </FacetGroup>
      <FacetGroup title="Finish">
        {distinct("finish").map((id) => {
          const f = finMap.get(id as Finish["id"]);
          return f ? (
            <FacetRow key={id} label={f.label} n={count("finish", id)} checked={sel.finish.includes(id)} onChange={() => toggle("finish", id)} swatch={<FinishDot finish={f} size={12} />} />
          ) : null;
        })}
      </FacetGroup>
      <FacetGroup title="Glass thickness">
        {distinct("glass").map((g) => (
          <FacetRow key={g} label={g} n={count("glass", g)} checked={sel.glass.includes(g)} onChange={() => toggle("glass", g)} mono />
        ))}
      </FacetGroup>
      <FacetGroup title="Material grade">
        {distinct("material").map((m) => (
          <FacetRow key={m} label={m} n={count("material", m)} checked={sel.material.includes(m)} onChange={() => toggle("material", m)} />
        ))}
      </FacetGroup>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-28">{facets}</div>
      </aside>
      <div className="min-w-0">
        {sel.category.length === 1 && (() => {
          const c = categories.find((x) => x.id === sel.category[0]);
          return c?.image ? (
            <div className="relative isolate mb-5 flex min-h-36 items-end overflow-hidden rounded-md bg-graphite p-5 sm:min-h-44">
              <Image src={c.image} alt="" fill sizes="(min-width:1024px) 900px, 100vw" className="-z-10 object-cover opacity-70" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-graphite via-graphite/70 to-transparent" />
              <div className="max-w-lg">
                <h2 className="text-2xl font-bold text-white">{c.label}</h2>
                {c.blurb && <p className="mt-1 text-sm text-white/80">{c.blurb}</p>}
              </div>
            </div>
          ) : null;
        })()}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                sync(sel, e.target.value);
              }}
              placeholder="Search SKU or product — e.g. AR-001A, spigot, 180° hinge"
              className="h-11 pl-9"
              aria-label="Search products"
            />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-11 lg:hidden">
                <SlidersHorizontal className="size-4" /> Filters {activeCount > 0 && <Badge className="ml-1">{activeCount}</Badge>}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="px-4 pb-8">{facets}</div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          <span>
            <strong className="text-foreground">{results.length}</strong> of {products.length} products
          </span>
          {(activeCount > 0 || q) && (
            <Button variant="ghost" size="sm" onClick={clear} className="h-7">
              <X className="size-3.5" /> Clear all
            </Button>
          )}
        </div>
        {results.length ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {results.map((p, i) => (
              <li key={p.sku}>
                <ProductCard p={p} priority={i < 4} finishes={p.finishes.map((id) => finMap.get(id as Finish["id"])).filter((f): f is Finish => !!f)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10 rounded-md border border-dashed p-10 text-center">
            <p className="font-medium">No products match.</p>
            <p className="mt-1 text-sm text-muted-foreground">Try fewer filters, or ask us on WhatsApp — we stock more than is listed.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function FacetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-3">{title}</legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
  );
}

function FacetRow({ label, n, checked, onChange, swatch, mono }: { label: string; n: number; checked: boolean; onChange: () => void; swatch?: React.ReactNode; mono?: boolean }) {
  return (
    <label className={`flex cursor-pointer items-center gap-2.5 rounded-sm px-1 py-1 text-sm hover:bg-surface ${n === 0 && !checked ? "opacity-45" : ""}`}>
      <Checkbox checked={checked} onCheckedChange={onChange} />
      {swatch}
      <span className={`flex-1 ${mono ? "font-mono text-[13px]" : ""}`}>{label}</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{n}</span>
    </label>
  );
}
