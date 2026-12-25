import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { JsonLd, webPageLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${site.name}, Laxmi Nagar, Delhi — call or WhatsApp ${site.phone} for quotes, dealer pricing and technical support.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const addr = `${site.address.street}, ${site.address.city} – ${site.address.postalCode}, India`;
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&z=15&output=embed`;
  const localLd = {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    "@id": `${site.url}/#store`,
    name: site.name,
    url: site.url,
    telephone: site.phoneE164,
    email: site.email,
    image: `${site.url}/brand/acron-logo.svg`,
    parentOrganization: { "@id": `${site.url}/#organization` },
    address: { "@type": "PostalAddress", streetAddress: site.address.street, addressLocality: site.address.city, postalCode: site.address.postalCode, addressRegion: site.address.region, addressCountry: site.address.country },
  };
  return (
    <main className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Talk to our sales team.</h1>
        <p className="mt-3 text-muted-foreground">Quotes, dealer pricing, samples and technical questions — WhatsApp is the fastest way to reach us.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <Button asChild size="lg" className="h-12 bg-whatsapp text-white hover:bg-whatsapp-hover">
            <a href={whatsappLink(`Hello ${site.shortName}, I have an inquiry.`)} target="_blank" rel="noopener"><WhatsAppIcon className="size-5" /> WhatsApp {site.phone}</a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12">
            <a href={`tel:${site.phoneE164}`}><Phone className="size-4" /> Call now</a>
          </Button>
        </div>
        <dl className="mt-10 space-y-5 text-sm">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
            <div><dt className="font-semibold">Address</dt><dd className="text-muted-foreground"><address className="not-italic">{addr}</address></dd></div>
          </div>
          <div className="flex gap-3">
            <Phone className="mt-0.5 size-5 shrink-0 text-primary" />
            <div><dt className="font-semibold">Phone / WhatsApp</dt><dd><a className="text-muted-foreground hover:text-foreground" href={`tel:${site.phoneE164}`}>{site.phone}</a></dd></div>
          </div>
          <div className="flex gap-3">
            <Mail className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <dt className="font-semibold">Email</dt>
              <dd className="flex flex-col">
                <a className="text-muted-foreground hover:text-foreground" href={`mailto:${site.email}`}>{site.email}</a>
                <a className="text-muted-foreground hover:text-foreground" href={`mailto:${site.legacyEmail}`}>{site.legacyEmail}</a>
              </dd>
            </div>
          </div>
        </dl>
      </div>
      <div className="min-h-80 overflow-hidden rounded-md border bg-surface">
        <iframe title={`Map: ${addr}`} src={mapSrc} className="h-full min-h-80 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
      <JsonLd data={localLd} />
      <JsonLd
        data={webPageLd({
          type: "ContactPage",
          path: "/contact",
          name: `Contact ${site.name}`,
          description: `Contact ${site.name}, Laxmi Nagar, Delhi — call or WhatsApp ${site.phone} for quotes, dealer pricing and technical support.`,
        })}
      />
    </main>
  );
}
