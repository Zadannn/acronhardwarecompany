import Image from "next/image";
import Link from "next/link";
import { getTaxonomy } from "@/lib/products";
import { site, whatsappLink } from "@/lib/site";

export function SiteFooter() {
  const tax = getTaxonomy();
  return (
    <footer className="mt-auto bg-graphite text-white/75">
      <div className="metal-rule" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-4">
        <div className="space-y-4">
          <Image src="/brand/acron-logo-light.svg" alt={site.name} width={180} height={46} className="h-10 w-auto" />
          <p className="text-sm leading-relaxed">{site.description}</p>
        </div>
        {tax.categories.map((c) => (
          <div key={c.id}>
            <p className="mb-3 text-xs font-semibold tracking-[0.12em] text-white uppercase">{c.label}</p>
            <ul className="space-y-2 text-sm">
              {c.sub_categories.slice(0, 7).map((s) => (
                <li key={s.id}>
                  <Link href={`/products?category=${c.id}&sub=${c.id}/${s.id}`} className="hover:text-white">{s.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm sm:px-8 md:flex-row md:items-center md:justify-between">
          <address className="not-italic">
            {site.address.street}, {site.address.city} {site.address.postalCode} ·{" "}
            <a href={`tel:${site.phoneE164}`} className="hover:text-white">{site.phone}</a> ·{" "}
            <a href={whatsappLink("Hello Acron")} className="hover:text-white" target="_blank" rel="noopener">WhatsApp</a> ·{" "}
            <a href={`mailto:${site.email}`} className="hover:text-white">{site.email}</a>
          </address>
          <nav aria-label="Footer" className="flex gap-4">
            <Link href="/catalogs" className="hover:text-white">Catalogs</Link>
            <Link href="/partners" className="hover:text-white">Become a Dealer</Link>
            <Link href="/about" className="hover:text-white">About</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
          </nav>
        </div>
        <p className="mx-auto max-w-7xl px-4 pb-6 text-xs text-white/50 sm:px-8">
          © {site.copyrightYear} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
