import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileText, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { InquiryPanel } from "@/components/inquiry-panel";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { labels, publicFileExists, summaries, tdsPath } from "@/lib/catalog";
import { glassLabel, inquiryText, inr, priceVisible, productHref } from "@/lib/format";
import { getProduct, getProducts } from "@/lib/products";
import type { Finish, Product } from "@/lib/schema";
import { site, whatsappLink } from "@/lib/site";

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const l = labels();
  const desc = [p.name, p.material_grade, glassLabel(p.glass_thickness_mm) && `for ${glassLabel(p.glass_thickness_mm)} glass`, l.sub(p)]
    .filter(Boolean)
    .join(" · ");
  return {
    title: `${p.sku_code} ${p.name}`,
    description: `${desc}. ${p.features.slice(0, 2).join(". ")} Bulk supply across India by ${site.name}.`.slice(0, 300),
    alternates: { canonical: productHref(p.slug) },
    openGraph: { type: "website", url: productHref(p.slug), title: `${p.sku_code} — ${p.name}`, images: p.images[0] ? [{ url: p.images[0] }] : undefined },
  };
}

function specRows(p: Product, l: ReturnType<typeof labels>): [string, string][] {
  const rows: [string, string | null | undefined][] = [
    ["SKU", p.sku_code],
    ["Category", `${l.category(p.category)} / ${l.sub(p)}`],
    ["Material", p.material_grade],
    ["Glass thickness", glassLabel(p.glass_thickness_mm)],
    ["Load capacity", p.load_capacity_kg ? `up to ${p.load_capacity_kg} kg` : null],
    ["Dimensions (mm)", p.dimensions_mm],
    ["Weight / 12 ft", p.weight_kg_per_12ft ? `${p.weight_kg_per_12ft.min}–${p.weight_kg_per_12ft.max} kg` : null],
    ["Finishes", p.finishes.map((f) => l.finish(f)?.label).filter(Boolean).join(", ")],
    ...Object.entries(p.specs).filter(([k]) => !["Section No.", "Weight / 12 ft"].includes(k)),
  ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const l = labels();
  const finishes = p.finishes.map((f) => l.finish(f)).filter((f): f is Finish => !!f);
  const url = `${site.url}${productHref(p.slug)}`;
  const hasTds = publicFileExists(tdsPath(p));
  const related = summaries(getProducts().filter((x) => x.sub_category === p.sub_category && x.category === p.category && x.slug !== p.slug).slice(0, 4));

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku_code,
    mpn: p.sku_code,
    url,
    image: p.images.map((i) => `${site.url}${i}`),
    category: `${l.category(p.category)} > ${l.sub(p)}`,
    brand: { "@type": "Brand", name: "Acron" },
    manufacturer: { "@id": `${site.url}/#organization` },
    material: p.material_grade ?? undefined,
    color: finishes.map((f) => f.label).join(", ") || undefined,
    description: [p.name, ...p.features].join(". "),
    additionalProperty: specRows(p, l).map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
    ...(priceVisible(p)
      ? { offers: { "@type": "Offer", priceCurrency: "INR", price: p.price_inr, availability: "https://schema.org/InStock", seller: { "@id": `${site.url}/#organization` } } }
      : {}),
  };
  const crumbsLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Products", item: `${site.url}/products` },
      { "@type": "ListItem", position: 2, name: l.category(p.category), item: `${site.url}/products?category=${p.category}` },
      { "@type": "ListItem", position: 3, name: p.name, item: url },
    ],
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-24 sm:px-8 sm:pt-10 lg:pb-10">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link href="/products">Products</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link href={`/products?category=${p.category}`}>{l.category(p.category)}</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:block" />
          <BreadcrumbItem className="hidden sm:inline-flex">
            <BreadcrumbLink asChild><Link href={`/products?category=${p.category}&sub=${p.category}/${p.sub_category}`}>{l.sub(p)}</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-mono">{p.sku_code}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery name={p.name} images={p.images} drawing={p.technical_drawing} />

        <div className="flex flex-col gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="spec-value text-primary">{p.sku_code}</span>
              <Badge variant="outline">{l.sub(p)}</Badge>
              {p.material_grade && <Badge variant="secondary">{p.material_grade}</Badge>}
            </div>
            <h1 className="mt-3 text-3xl font-bold sm:text-[2.1rem] sm:leading-tight">{p.name}</h1>
            {priceVisible(p) && (
              <p className="spec-value mt-3 text-xl">
                {inr(p.price_inr!)} <span className="text-sm text-muted-foreground">/ {p.price_unit}</span>
              </p>
            )}
          </div>

          {p.features.length > 0 && (
            <ul className="grid gap-1.5 text-sm text-foreground/85 sm:grid-cols-2">
              {p.features.slice(0, 8).map((f) => (
                <li key={f} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-primary" />{f}</li>
              ))}
            </ul>
          )}

          <div className="rounded-md border p-5">
            <InquiryPanel sku={p.sku_code} name={p.name} url={url} finishes={finishes} />
          </div>

          <div className="flex flex-wrap gap-2">
            {hasTds ? (
              <Button asChild variant="outline">
                <a href={tdsPath(p)} download><Download className="size-4" /> Download TDS (PDF)</a>
              </Button>
            ) : (
              <Button asChild variant="outline">
                <a href={whatsappLink(`Please send the technical data sheet for ${p.sku_code} — ${p.name}.`)} target="_blank" rel="noopener">
                  <FileText className="size-4" /> Request TDS
                </a>
              </Button>
            )}
            <Button asChild variant="ghost">
              <a href={`tel:${site.phoneE164}`}><Phone className="size-4" /> {site.phone}</a>
            </Button>
          </div>
        </div>
      </div>

      <section className="mt-14 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="eyebrow">Specifications</h2>
          <Table className="mt-4 border">
            <TableBody>
              {specRows(p, l).map(([k, v]) => (
                <TableRow key={k} className="even:bg-surface">
                  <TableHead className="w-44 font-medium text-muted-foreground">{k}</TableHead>
                  <TableCell className="spec-value whitespace-normal">{v}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {p.data_status !== "complete" && (
            <p className="mt-3 text-xs text-muted-foreground">Some specifications are being updated — confirm critical dimensions with our team before ordering.</p>
          )}
        </div>
        <div className="space-y-8">
          {p.system_components.length > 0 && (
            <div>
              <h2 className="eyebrow">System components</h2>
              <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                {p.system_components.map((c, i) => (
                  <li key={c} className="flex items-center gap-3 rounded-sm border px-3 py-2">
                    <span className="spec-value text-xs text-primary">{String(i + 1).padStart(2, "0")}</span>{c}
                  </li>
                ))}
              </ol>
            </div>
          )}
          {p.variants.length > 1 && (
            <div>
              <h2 className="eyebrow">Variants</h2>
              <ul className="mt-4 divide-y rounded-md border text-sm">
                {p.variants.map((v) => (
                  <li key={v.label} className="flex items-center justify-between px-3 py-2.5">
                    <span>{v.label}</span>
                    <span className="spec-value text-muted-foreground">{priceVisible(p) && v.price_inr ? inr(v.price_inr) : "Price on request"}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold">More in {l.sub(p)}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {related.map((r) => (
              <li key={r.sku}>
                <ProductCard p={r} finishes={r.finishes.map((f) => l.finish(f)).filter((f): f is Finish => !!f)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
        <Button asChild variant="outline" className="h-11 flex-none">
          <a href={`tel:${site.phoneE164}`} aria-label="Call"><Phone className="size-4" /></a>
        </Button>
        <Button asChild className="h-11 flex-1 bg-whatsapp text-white hover:bg-whatsapp-hover">
          <a href={whatsappLink(inquiryText({ sku: p.sku_code, name: p.name, url }))} target="_blank" rel="noopener">
            <WhatsAppIcon className="size-5" /> Get bulk quote · {p.sku_code}
          </a>
        </Button>
      </div>
      <JsonLd data={productLd} />
      <JsonLd data={crumbsLd} />
    </main>
  );
}
