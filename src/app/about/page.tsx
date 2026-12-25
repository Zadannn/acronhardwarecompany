import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd, webPageLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { getProducts, getTaxonomy } from "@/lib/products";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `${site.name} is a Delhi-based manufacturer, importer, wholesaler and distributor of glass door hardware, slim aluminium profile systems and glass railing profiles.`,
  alternates: { canonical: "/about" },
};

const STATES = [
  "Delhi", "Haryana", "Punjab", "Uttar Pradesh", "Uttarakhand", "Himachal Pradesh", "Jammu & Kashmir", "Rajasthan", "Gujarat", "Maharashtra", "Goa",
  "Madhya Pradesh", "Bihar", "Jharkhand", "West Bengal", "Assam", "Manipur", "Arunachal Pradesh", "Tripura", "Karnataka", "Tamil Nadu", "Kerala",
];

export default function AboutPage() {
  const tax = getTaxonomy();
  const products = getProducts();
  return (
    <main>
      <JsonLd
        data={webPageLd({
          type: "AboutPage",
          path: "/about",
          name: `About ${site.name}`,
          description: `${site.name} is a Delhi-based manufacturer, importer, wholesaler and distributor of glass door hardware, slim aluminium profile systems and glass railing profiles.`,
        })}
      />
      <section className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-2">
        <div>
          <p className="eyebrow">About Acron</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">We don&apos;t just supply hardware — we help build better spaces.</h1>
          <div className="mt-6 space-y-4 text-foreground/85">
            <p>
              {site.name} is a trusted name in the glass door hardware industry, offering innovative, durable and stylish solutions for modern spaces. With a strong focus on quality, precision and design, we bring together functionality and aesthetics in every product we deliver.
            </p>
            <p>
              We are committed to providing high-performance hardware systems that meet the evolving needs of architects, interior designers, builders and end users — from SS 304 shower hinges and patch fittings to ultra-slim aluminium door systems and glass railing profiles.
            </p>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-6 border-t pt-6 sm:grid-cols-4">
            {[
              [site.stats.customers, "Happy customers"],
              [site.stats.years, "Years of trust"],
              [`${products.length}+`, "SKUs"],
              [`${STATES.length}`, "States served"],
            ].map(([k, v]) => (
              <div key={v}>
                <dt className="text-xs text-muted-foreground">{v}</dt>
                <dd className="font-heading text-2xl font-bold">{k}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-muted-foreground">{site.roles.join(" · ")}</p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-surface lg:aspect-auto">
          <Image src="/products/acr-sp-dbl/main.webp" alt="Acron slim profile double-door glass partition" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>
      <section className="border-y bg-surface">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-3">
          {tax.categories.map((c) => (
            <div key={c.id}>
              <h2 className="text-lg font-bold">{c.label}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{c.blurb}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {c.sub_categories.map((s) => (
                  <li key={s.id} className="rounded-sm border bg-background px-2 py-1 text-xs">{s.label}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8">
        <p className="eyebrow">Our network</p>
        <h2 className="mt-3 text-2xl font-bold">Supplying dealers and projects across India</h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {STATES.map((s) => <li key={s} className="rounded-sm border px-3 py-1.5 text-sm">{s}</li>)}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild><Link href="/partners">Become a dealer</Link></Button>
          <Button asChild variant="outline"><Link href="/contact">Contact us</Link></Button>
        </div>
      </section>
    </main>
  );
}
