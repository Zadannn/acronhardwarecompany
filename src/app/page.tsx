import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, ShieldCheck, Layers, Gauge, Ruler, Palette, Truck } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { labels, summaries } from "@/lib/catalog";
import { getProducts, getTaxonomy } from "@/lib/products";
import type { Finish } from "@/lib/schema";
import { site, whatsappLink } from "@/lib/site";

const PILLAR_IMG: Record<string, string> = {
  "glass-hardware": "/products/ar-001a/main.webp",
  "slim-profiles": "/products/acr-sp-dbl/main.webp",
  "railing-profiles": "/products/acr-rp-3498/render.webp",
};

const APPLICATIONS = [
  { title: "Office partitions", text: "Slim 16×45 / 25×45 swing and double-door systems.", img: "/products/acr-sp-hng/main.webp", href: "/products?category=slim-profiles&sub=slim-profiles/swing-door-systems" },
  { title: "Residential sliding", text: "Telescopic 2, 3 and 4-track soft-close sliders.", img: "/products/acr-sp-sld-3s1f/main.webp", href: "/products?category=slim-profiles&sub=slim-profiles/sliding-systems" },
  { title: "Shower enclosures", text: "SS 304 hinges, seals and slim shower systems.", img: "/products/acr-sp-shw-1h1f/main.webp", href: "/products?sub=glass-hardware/shower-hinges,slim-profiles/shower-enclosures" },
  { title: "Folding & moving walls", text: "Slide-n-fold and 3+0 / 4+0 moving wall systems.", img: "/products/acr-sp-snf/main.webp", href: "/products?category=slim-profiles" },
  { title: "Facades & spider glazing", text: "Spider fittings, routels, fin brackets.", img: "/products/arsf-002/main.webp", href: "/products?sub=glass-hardware/spider-fittings" },
  { title: "Balcony & stair railings", text: "Base shoes, top rails and SS spigots.", img: "/products/acr-rp-5434/render.webp", href: "/products?category=railing-profiles" },
];

const TRUST = [
  { icon: ShieldCheck, k: "SS 304", v: "Stainless steel fittings — hinges, patches, spiders, spigots" },
  { icon: Layers, k: "16×45", v: "Ultra-slim aluminium profile series, plus 25×45 frames" },
  { icon: Ruler, k: "8–15 mm", v: "Toughened glass compatibility across the range" },
  { icon: Gauge, k: "150 kg", v: "Door loads on floor springs, pivots and slim systems" },
  { icon: Palette, k: "4 finishes", v: "Black, Bright Gold, Rose Gold & Champagne brush" },
  { icon: Truck, k: "Pan-India", v: "Dealer network across 20+ states" },
];

const FEATURED = ["AR-001A", "AR-8000-CP", "ARPF-10", "ARDL-33", "AR-4112", "SG-101", "ACR-SP-SLD-2S1F", "ACR-RP-5434"];

export default function Home() {
  const tax = getTaxonomy();
  const all = getProducts();
  const l = labels();
  const featured = summaries(FEATURED.map((s) => all.find((p) => p.sku_code === s)).filter((p) => !!p));
  const fin = (ids: string[]) => ids.map((f) => l.finish(f)).filter((f): f is Finish => !!f);

  return (
    <main>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-graphite text-white">
        <Image src="/products/acr-sp-sld-2s1f/main.webp" alt="Acron slim aluminium sliding glass partition in a modern interior" fill priority sizes="100vw" className="-z-10 object-cover opacity-55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-graphite via-graphite/80 to-graphite/10" />
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-20 sm:px-8 sm:py-28 lg:py-32">
          <p className="w-fit border-l-2 border-primary pl-2 text-xs font-semibold tracking-[0.14em] text-white/80 uppercase">{site.tagline}</p>
          <h1 className="max-w-3xl text-4xl leading-[1.08] font-bold text-white sm:text-5xl lg:text-6xl">
            Precision glass hardware & slim aluminium systems.
          </h1>
          <p className="max-w-xl text-lg text-white/80">
            SS 304 fittings, ultra-slim profile doors and glass railing profiles — engineered for architects, fabricators and dealers across India.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-6">
              <Link href="/products">Explore {all.length}+ products <ArrowRight className="size-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 border-white/30 bg-white/5 px-6 text-white hover:bg-white/15 hover:text-white">
              <Link href="/catalogs"><Download className="size-4" /> Download catalogs</Link>
            </Button>
          </div>
          <dl className="mt-6 grid max-w-2xl grid-cols-2 gap-6 border-t border-white/15 pt-6 sm:grid-cols-4">
            {[
              [site.stats.customers, "Happy customers"],
              [site.stats.years, "Years of trust"],
              [`${all.length}+`, "Catalogued SKUs"],
              ["20+", "States served"],
            ].map(([k, v]) => (
              <div key={v}>
                <dt className="sr-only">{v}</dt>
                <dd className="font-heading text-3xl font-bold">{k}</dd>
                <dd className="text-sm text-white/65">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Pillars */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
        <p className="eyebrow">Three core ranges</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">One supplier for the whole glass package.</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {tax.categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.id}`} className="group flex flex-col overflow-hidden rounded-md border bg-card hover:shadow-sm">
              <div className="relative aspect-[4/3] bg-surface">
                <Image src={PILLAR_IMG[c.id]} alt={c.label} fill sizes="(min-width:768px) 33vw, 100vw" className={c.id === "slim-profiles" ? "object-cover" : "object-contain p-8 mix-blend-multiply"} />
              </div>
              <div className="flex flex-1 flex-col gap-2 border-t p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-xl font-bold">{c.label}</h3>
                  <span className="spec-value text-xs text-muted-foreground">{all.filter((p) => p.category === c.id).length} SKUs</span>
                </div>
                <p className="text-sm text-muted-foreground">{c.blurb}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-primary">
                  View range <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Technical trust strip */}
      <section className="border-y bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-4 sm:px-8 md:grid-cols-3 lg:grid-cols-6">
          {TRUST.map(({ icon: Icon, k, v }) => (
            <div key={k} className="flex flex-col gap-2 py-8 pr-4">
              <Icon className="size-5 text-primary" />
              <span className="font-mono text-lg font-medium">{k}</span>
              <span className="text-xs leading-relaxed text-muted-foreground">{v}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Applications */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
        <p className="eyebrow">Applications</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Specified for every glass opening.</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {APPLICATIONS.map((a) => (
            <Link key={a.title} href={a.href} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-md bg-graphite">
              <Image src={a.img} alt={a.title} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="p-5 text-white">
                <h3 className="text-lg font-bold text-white">{a.title}</h3>
                <p className="text-sm text-white/80">{a.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-8 sm:pb-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Best sellers</p>
            <h2 className="mt-3 text-3xl font-bold">Popular with fabricators</h2>
          </div>
          <Link href="/products" className="hidden text-sm font-semibold text-primary sm:inline-flex">All products →</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {featured.map((p) => (
            <li key={p.sku}><ProductCard p={p} finishes={fin(p.finishes)} /></li>
          ))}
        </ul>
      </section>

      {/* CTA band */}
      <section className="bg-graphite text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 md:grid-cols-2">
          <div>
            <p className="w-fit border-l-2 border-primary pl-2 text-xs font-semibold tracking-[0.14em] text-white/70 uppercase">Catalog hub</p>
            <h2 className="mt-3 text-3xl font-bold text-white">Spec sheets & catalogs, ready to print.</h2>
            <p className="mt-3 text-white/70">Category catalogs and a master catalog — always generated from the same data as this website.</p>
            <Button asChild className="mt-6"><Link href="/catalogs"><Download className="size-4" /> Catalog downloads</Link></Button>
          </div>
          <div>
            <p className="w-fit border-l-2 border-primary pl-2 text-xs font-semibold tracking-[0.14em] text-white/70 uppercase">Trade</p>
            <h2 className="mt-3 text-3xl font-bold text-white">Dealers, fabricators & architects.</h2>
            <p className="mt-3 text-white/70">Dealer pricing, project quotes and sample support. Reply within one working day.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link href="/partners">Become a partner</Link></Button>
              <Button asChild className="bg-whatsapp text-white hover:bg-whatsapp/90">
                <a href={whatsappLink("Hello Acron, I'd like dealer pricing.")} target="_blank" rel="noopener"><WhatsAppIcon className="size-4" /> WhatsApp sales</a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
