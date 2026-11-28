import Image from "next/image";
import { getProducts, getTaxonomy } from "@/lib/products";
import { site } from "@/lib/site";

/** Phase 2 placeholder — replaced by the full homepage in Phase 3. */
export default function Home() {
  const products = getProducts();
  const tax = getTaxonomy();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-16 sm:px-8">
      <Image src="/brand/acron-logo.svg" alt={site.name} width={320} height={80} priority />
      <div>
        <p className="eyebrow">Data pipeline online</p>
        <h1 className="mt-3 text-4xl font-bold">{site.tagline}</h1>
        <p className="mt-3 text-muted-foreground">{products.length} validated SKUs across {tax.categories.length} categories.</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-3">
        {tax.categories.map((c) => (
          <li key={c.id} className="rounded-md border p-5">
            <p className="eyebrow">{c.label}</p>
            <p className="spec-value mt-2">{products.filter((p) => p.category === c.id).length} SKUs</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
