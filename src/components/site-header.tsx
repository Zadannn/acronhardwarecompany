import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { MobileNav } from "@/components/mobile-nav";
import { WhatsAppIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { site, whatsappLink } from "@/lib/site";

export const NAV = [
  { href: "/products", label: "Products" },
  { href: "/products?category=glass-hardware", label: "Glass Hardware" },
  { href: "/products?category=slim-profiles", label: "Slim Profiles" },
  { href: "/products?category=railing-profiles", label: "Railing" },
  { href: "/catalogs", label: "Catalogs" },
  { href: "/partners", label: "Dealers & Architects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="hidden border-b bg-graphite text-[13px] text-white/80 md:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 sm:px-8">
          <span>{site.roles.join(" · ")} · Delhi, India</span>
          <div className="flex items-center gap-5">
            <a href={`tel:${site.phoneE164}`} className="hover:text-white">{site.phone}</a>
            <a href={`mailto:${site.email}`} className="hover:text-white">{site.email}</a>
          </div>
        </div>
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-8">
        <Link href="/" className="shrink-0" aria-label={`${site.name} home`}>
          <Image src="/brand/acron-logo.svg" alt={site.name} width={168} height={42} priority className="h-9 w-auto" />
        </Link>
        <nav aria-label="Main" className="hidden flex-1 items-center gap-1 lg:flex">
          {NAV.filter((n) => n.href !== "/products").map((n) => (
            <Link key={n.href} href={n.href} className="rounded-sm px-2.5 py-2 text-sm font-medium text-foreground/80 hover:bg-surface hover:text-foreground">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <a href={`tel:${site.phoneE164}`}>
              <Phone className="size-4" /> Call
            </a>
          </Button>
          <Button asChild size="sm" className="bg-whatsapp text-white hover:bg-whatsapp/90">
            <a href={whatsappLink(`Hello ${site.shortName}, I have an inquiry.`)} target="_blank" rel="noopener">
              <WhatsAppIcon className="size-4" /> <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </Button>
          <MobileNav items={[...NAV]} />
        </div>
      </div>
    </header>
  );
}
