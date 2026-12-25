import type { Metadata } from "next";
import { Suspense } from "react";
import { JsonLd, webPageLd } from "@/components/json-ld";
import { ProductBrowser } from "@/components/product-browser";
import { CATEGORY_IMAGE } from "@/components/site-header";
import { summaries } from "@/lib/catalog";
import { getFinishes, getTaxonomy } from "@/lib/products";

export const metadata: Metadata = {
  title: "Products — Glass Hardware, Slim Profiles & Railing",
  description:
    "Browse 200+ Acron SKUs: SS 304 shower hinges, patch fittings, floor springs, locks, handles, spider fittings, slim aluminium door systems, glass railing top rails, base shoes and spigots.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  const tax = getTaxonomy();
  const categories = tax.categories.map((c) => ({ id: c.id, label: c.label, blurb: c.blurb, image: CATEGORY_IMAGE[c.id], subs: c.sub_categories }));
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
      <JsonLd
        data={webPageLd({
          type: "CollectionPage",
          path: "/products",
          name: "Products — Glass Hardware, Slim Profiles & Railing",
          description:
            "Browse 200+ Acron SKUs: SS 304 shower hinges, patch fittings, floor springs, locks, handles, spider fittings, slim aluminium door systems, glass railing top rails, base shoes and spigots.",
        })}
      />
      <p className="eyebrow">Product range</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">All products</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Filter by category, finish, glass thickness or material — or search any SKU code. Every product can be quoted in bulk on WhatsApp.
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="min-h-[80vh] animate-pulse rounded-md bg-surface" />}>
          <ProductBrowser products={summaries()} finishes={getFinishes()} categories={categories} />
        </Suspense>
      </div>
    </main>
  );
}
