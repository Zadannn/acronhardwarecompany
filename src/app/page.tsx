import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, ShieldCheck, Layers, Gauge, Ruler, Palette, Truck, Factory, PackageCheck, MapPin, Award } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { JsonLd, webPageLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { labels } from "@/lib/catalog";
import { productHref } from "@/lib/format";
import { getProducts, getTaxonomy } from "@/lib/products";
import type { Product } from "@/lib/schema";
import { site, whatsappLink } from "@/lib/site";

/** Representative product per glass-hardware sub-category (photo for the range tiles). */
const RANGE_TILES: [string, string][] = [
  ["floor-springs", "AR-8000-CP"],
  ["shower-hinges", "AR-001A"],
  ["patch-fittings", "ARPF-583"],
  ["glass-door-locks", "ARDL-29"],
  ["door-handles", "AR-4112"],
  ["glass-connectors", "AR-1203"],
  ["spider-fittings", "ARSF-002"],
  ["sliding-systems", "ARSR-002"],
];

const FLOOR_SPRINGS = ["AR-75-CP", "AR-8000-CP", "AR-9000-CP", "ARHP-1000-CP"];

const APPLICATIONS = [
  { title: "Office partitions", text: "Slim swing and double-door systems.", img: "/products/acr-sp-hng/main.webp", href: "/products?category=slim-profiles&sub=slim-profiles/swing-door-systems" },
  { title: "Shower enclosures", text: "SS 304 hinges, seals and slim shower systems.", img: "/products/acr-sp-shw-1h1f/main.webp", href: "/products?sub=glass-hardware/shower-hinges,slim-profiles/shower-enclosures" },
  { title: "Residential sliding", text: "Telescopic soft-close sliders.", img: "/products/acr-sp-sld-3s1f/main.webp", href: "/products?category=slim-profiles&sub=slim-profiles/sliding-systems" },
];

const TRUST = [
  { icon: ShieldCheck, k: "SS 304", v: "Stainless steel fittings" },
  { icon: Gauge, k: "150 kg", v: "Door loads on floor springs" },
  { icon: Ruler, k: "8–15 mm", v: "Toughened glass range" },
  { icon: Layers, k: "16×45", v: "Ultra-slim profile series" },
  { icon: Palette, k: "4 finishes", v: "Black · Gold · Rose Gold · Champagne" },
  { icon: Truck, k: "22 states", v: "Dealer network across India" },
];

const SHOWCASE_FINISHES = ["black-matt", "bright-gold-brush", "rose-gold-brush", "champagne-brush", "ss-satin", "ss-polish"];

export default function Home() {
  const tax = getTaxonomy();
  const all = getProducts();
  const l = labels();
  const by = (sku: string) => all.find((p) => p.sku_code === sku);
  const springs = FLOOR_SPRINGS.map(by).filter((p): p is Product => !!p);
  const gh = tax.categories.find((c) => c.id === "glass-hardware")!;
  const ghCount = all.filter((p) => p.category === "glass-hardware").length;
  const subLabel = (id: string) => gh.sub_categories.find((s) => s.id === id)?.label ?? id;
  const subCount = (id: string) => all.filter((p) => p.category === "glass-hardware" && p.sub_category === id).length;

  return (
    <main>
      <JsonLd
        data={webPageLd({
          path: "/",
          name: `${site.name} — ${site.tagline}`,
          description: site.description,
        })}
      />
      {/* Hero: brand first, flagship product second */}
      <section className="relative isolate overflow-hidden bg-graphite text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_40%,#2b323c_0%,#1c2128_60%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div className="flex flex-col gap-7">
            <p className="w-fit border-l-2 border-primary pl-2 text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">
              {site.roles.join(" · ")}
            </p>
            <h1 className="text-4xl leading-[1.05] font-bold text-white sm:text-5xl lg:text-[3.6rem]">
              Engineered glass hardware, trusted by <span className="text-primary">{site.stats.customers}</span> customers.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-white/75">
              Acron Hardware Company supplies precision floor springs, SS 304 shower hinges, patch fittings and complete glass door systems to
              fabricators, architects and dealers across India — from our base in Delhi.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 px-6">
                <Link href="/products?category=glass-hardware&sub=glass-hardware/floor-springs">
                  Explore floor springs <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-white/25 bg-white/5 px-6 text-white hover:bg-white/15 hover:text-white">
                <Link href="/catalogs"><Download className="size-4" /> Download catalog</Link>
              </Button>
            </div>
            <dl className="mt-2 grid max-w-lg grid-cols-3 gap-6 border-t border-white/15 pt-6">
              {[
                [site.stats.customers, "Happy customers"],
                [site.stats.years, "Years of trust"],
                [`${all.length}+`, "Products"],
              ].map(([k, v]) => (
                <div key={v}>
                  <dt className="sr-only">{v}</dt>
                  <dd className="font-heading text-3xl font-bold">{k}</dd>
                  <dd className="text-sm text-white/60">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-gradient-to-b from-white to-[#e9ecef] shadow-2xl shadow-black/40">
              <Image src="/products/ar-8000-cp/main.webp" alt="Acron AR-8000 floor spring" fill priority sizes="(min-width:1024px) 520px, 90vw" className="object-contain p-[9%]" />
              <span className="absolute top-4 left-4 rounded-sm bg-graphite px-2.5 py-1 font-mono text-xs text-white">AR-8000</span>
              <span className="absolute top-4 right-4 rounded-sm bg-primary px-2.5 py-1 text-xs font-semibold text-white">Best seller</span>
            </div>
            <div className="absolute -bottom-6 left-1/2 flex w-[92%] -translate-x-1/2 items-center justify-between gap-4 rounded-md border border-white/10 bg-graphite/95 px-5 py-3.5 text-white shadow-xl backdrop-blur">
              <div>
                <p className="text-xs text-white/60">Flagship floor spring</p>
                <p className="font-heading font-bold">Up to 120 kg · Double spring</p>
              </div>
              <Link href={productHref(by("AR-8000-CP")?.slug ?? "")} className="shrink-0 text-sm font-semibold text-primary hover:underline">
                View →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-8 md:grid-cols-3 lg:grid-cols-6">
          {TRUST.map(({ icon: Icon, k, v }) => (
            <div key={k} className="flex items-center gap-3 py-6 pr-3">
              <Icon className="size-5 shrink-0 text-primary" />
              <div>
                <p className="font-mono text-[15px] leading-tight font-medium">{k}</p>
                <p className="text-xs text-muted-foreground">{v}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Brand introduction */}
      <section className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-8 lg:grid-cols-2 lg:items-center">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
          <Image src="/products/acr-sp-dbl/main.webp" alt="Glass double door with Acron hardware" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          <div className="absolute bottom-0 left-0 flex items-center gap-3 rounded-tr-xl bg-background px-5 py-4">
            <Image src="/brand/acron-mark.svg" alt="" width={40} height={40} />
            <div>
              <p className="font-heading text-sm font-bold">{site.name}</p>
              <p className="text-xs text-muted-foreground">Laxmi Nagar, Delhi · {site.stats.years} years of trust</p>
            </div>
          </div>
        </div>
        <div>
          <p className="eyebrow">About Acron</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">We don&apos;t just supply hardware — we help build better spaces.</h2>
          <p className="mt-5 leading-relaxed text-foreground/80">
            Acron is a trusted name in the glass door hardware industry, offering innovative, durable and stylish solutions for modern spaces.
            With a strong focus on quality, precision and design, we bring functionality and aesthetics together in every product — for
            architects, interior designers, builders, fabricators and end users.
          </p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {[
              { icon: Factory, t: "Manufacturer & importer", d: "Direct sourcing and quality checks on every lot." },
              { icon: PackageCheck, t: "Ready stock in Delhi", d: "High-volume SKUs dispatched across India." },
              { icon: Award, t: "SS 304 grade", d: "Hinges, patches, spiders and spigots in stainless 304." },
              { icon: MapPin, t: "22-state dealer network", d: "Local support from the North-East to Kerala." },
            ].map(({ icon: Icon, t, d }) => (
              <li key={t} className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface"><Icon className="size-5 text-primary" /></span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-8"><Link href="/about">Our story <ArrowRight className="size-4" /></Link></Button>
        </div>
      </section>

      {/* Star range: floor springs */}
      <section className="bg-graphite text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="w-fit border-l-2 border-primary pl-2 text-xs font-semibold tracking-[0.16em] text-white/70 uppercase">Flagship range</p>
              <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">Floor springs & hydraulic patches</h2>
              <p className="mt-3 text-white/70">
                Single and double-spring floor springs for frameless glass doors from 60 to 150 kg — supplied as complete combo packs with SS 304
                patches, pivot and handle, in Epoxy, Gold, Rose Gold and Black.
              </p>
            </div>
            <Button asChild variant="outline" className="w-fit border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/products?category=glass-hardware&sub=glass-hardware/floor-springs">All floor springs <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {springs.map((p) => (
              <li key={p.sku_code}>
                <Link href={productHref(p.slug)} className="group flex h-full flex-col overflow-hidden rounded-lg bg-white text-foreground transition-transform hover:-translate-y-0.5">
                  <div className="relative aspect-[4/3] bg-gradient-to-b from-white to-surface">
                    {p.images[0] && <Image src={p.images[0]} alt={p.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-contain p-6" />}
                    <span className="absolute top-3 left-3 font-mono text-xs text-primary">{p.sku_code.replace("-CP", "")}</span>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 border-t p-5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-heading text-4xl font-bold">{p.load_capacity_kg}</span>
                      <span className="text-sm text-muted-foreground">kg door load</span>
                    </div>
                    <p className="text-sm font-semibold">{p.name.split(" — ")[0]}</p>
                    <dl className="mt-auto space-y-1 text-xs text-muted-foreground">
                      {p.specs["Door width"] && (
                        <div className="flex justify-between gap-2"><dt>Door width</dt><dd className="font-mono text-foreground">{p.specs["Door width"]}</dd></div>
                      )}
                      {p.specs["Mechanism"] && (
                        <div className="flex justify-between gap-2"><dt>Mechanism</dt><dd className="text-right font-mono text-foreground">{p.specs["Mechanism"]}</dd></div>
                      )}
                    </dl>
                    {p.variants.length > 1 && (
                      <div className="flex items-center gap-1.5 border-t pt-3">
                        {p.variants.map((v) => {
                          const f = v.finish ? l.finish(v.finish) : undefined;
                          return f ? <span key={v.label} title={v.label} className="size-4 rounded-full ring-1 ring-black/10" style={{ background: f.hex }} /> : null;
                        })}
                        <span className="ml-1 text-xs text-muted-foreground">{p.variants.length} finishes</span>
                      </div>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Glass hardware range */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Glass hardware</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">The complete glass door package.</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">{gh.blurb}</p>
          </div>
          <Link href="/products?category=glass-hardware" className="text-sm font-semibold text-primary">All {ghCount} glass hardware products →</Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {RANGE_TILES.map(([sub, sku]) => {
            const p = by(sku);
            return (
              <li key={sub}>
                <Link href={`/products?category=glass-hardware&sub=glass-hardware/${sub}`} className="group flex h-full flex-col overflow-hidden rounded-lg border bg-card hover:shadow-md">
                  <div className="relative aspect-square bg-gradient-to-b from-white to-surface">
                    {p?.images[0] && <Image src={p.images[0]} alt={subLabel(sub)} fill sizes="(min-width:768px) 25vw, 50vw" className="object-contain p-[12%] transition-transform duration-300 group-hover:scale-105" />}
                  </div>
                  <div className="flex items-center justify-between border-t px-4 py-3">
                    <span className="text-sm font-semibold">{subLabel(sub)}</span>
                    <span className="font-mono text-xs text-muted-foreground">{subCount(sub)}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Also from Acron: profiles + railing */}
      <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 pb-20 sm:px-8 md:grid-cols-2">
        {[
          { id: "slim-profiles", img: "/products/acr-sp-sld-2s1f/main.webp", cover: true },
          { id: "railing-profiles", img: "/products/acr-rp-5434/render.webp", cover: false },
        ].map(({ id, img, cover }) => {
          const c = tax.categories.find((x) => x.id === id)!;
          return (
            <Link key={id} href={`/products?category=${id}`} className="group relative isolate flex min-h-80 flex-col justify-end overflow-hidden rounded-xl bg-graphite p-7 text-white">
              <Image src={img} alt={c.label} fill sizes="(min-width:768px) 50vw, 100vw" className={`-z-10 transition-transform duration-500 group-hover:scale-105 ${cover ? "object-cover" : "bg-[#eef0f2] object-contain p-10"}`} />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <p className="text-xs font-semibold tracking-[0.16em] text-white/70 uppercase">Also from Acron</p>
              <h3 className="mt-2 text-2xl font-bold text-white">{c.label}</h3>
              <p className="mt-1 max-w-md text-sm text-white/80">{c.blurb}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                {all.filter((p) => p.category === id).length} products <ArrowRight className="size-4" />
              </span>
            </Link>
          );
        })}
      </section>

      {/* Applications */}
      <section className="border-t bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
          <p className="eyebrow">Applications</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Specified for every glass opening.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {APPLICATIONS.map((a) => (
              <Link key={a.title} href={a.href} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-xl bg-graphite">
                <Image src={a.img} alt={a.title} fill sizes="(min-width:768px) 33vw, 100vw" className="-z-10 object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="p-5 text-white">
                  <h3 className="text-lg font-bold text-white">{a.title}</h3>
                  <p className="text-sm text-white/80">{a.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Finishes + how to order */}
      <section className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-8 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Finishes</p>
          <h2 className="mt-3 text-3xl font-bold">Matched finishes, one opening.</h2>
          <p className="mt-3 text-muted-foreground">Profiles, handles, hinges and patches in coordinated colours.</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {SHOWCASE_FINISHES.map((id) => {
              const f = l.finish(id);
              return f ? (
                <li key={id} className="flex items-center gap-3 rounded-md border p-3">
                  <span className="size-9 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: `linear-gradient(135deg, #ffffff55 0%, transparent 50%, #00000022 100%), ${f.hex}` }} />
                  <span className="text-sm font-medium">{f.label}</span>
                </li>
              ) : null;
            })}
          </ul>
        </div>
        <div>
          <p className="eyebrow">How to order</p>
          <h2 className="mt-3 text-3xl font-bold">From SKU to site in three steps.</h2>
          <ol className="mt-6 space-y-3">
            {[
              ["01", "Pick the SKU", "Search by code or filter by glass thickness, finish and material."],
              ["02", "Send a bulk inquiry", "One tap on WhatsApp sends SKU, finish and quantity to our sales desk."],
              ["03", "Get price & dispatch", "Dealer pricing within one working day; ready stock ships from Delhi."],
            ].map(([n, t, d]) => (
              <li key={n} className="flex gap-4 rounded-md border p-4">
                <span className="font-mono text-sm text-primary">{n}</span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-primary text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold text-white">Dealer pricing & project quotes.</h2>
            <p className="mt-2 text-white">Fabricators, dealers and architects — talk to our sales desk today.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 bg-white text-primary hover:bg-white/90">
              <a href={whatsappLink("Hello Acron, I'd like dealer pricing.")} target="_blank" rel="noopener"><WhatsAppIcon className="size-5" /> WhatsApp sales</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 border-white/50 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/partners">Become a partner</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
