import type { Metadata } from "next";
import { BadgePercent, PackageCheck, Ruler, Headset } from "lucide-react";
import { JsonLd, webPageLd } from "@/components/json-ld";
import { PartnerForm } from "@/components/partner-form";

export const metadata: Metadata = {
  title: "Dealers, Fabricators & Architects",
  description: "Partner with Acron Hardware Company — dealer pricing, project quotes, specification support and samples for glass hardware, slim profiles and railing systems.",
  alternates: { canonical: "/partners" },
};

const PERKS = [
  { icon: BadgePercent, t: "Dealer pricing", d: "Tiered trade pricing and credit terms for registered dealers." },
  { icon: PackageCheck, t: "Ready stock", d: "High-volume SKUs held in Delhi for fast dispatch across India." },
  { icon: Ruler, t: "Specification support", d: "Drawings, TDS and system selection for architects and consultants." },
  { icon: Headset, t: "Project desk", d: "One contact for quotes, samples and site queries." },
];

export default function PartnersPage() {
  return (
    <main className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_1.2fr]">
      <JsonLd
        data={webPageLd({
          path: "/partners",
          name: "Dealers, Fabricators & Architects",
          description: "Partner with Acron Hardware Company — dealer pricing, project quotes, specification support and samples for glass hardware, slim profiles and railing systems.",
        })}
      />
      <div>
        <p className="eyebrow">B2B partners</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Grow with Acron.</h1>
        <p className="mt-3 text-muted-foreground">
          We work with dealers, fabricators, architects and builders across India. Tell us about your business and our team will respond within one working day.
        </p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          {PERKS.map(({ icon: Icon, t, d }) => (
            <li key={t} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border bg-surface"><Icon className="size-5 text-primary" /></span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-md border p-6 sm:p-8">
        <h2 className="text-xl font-bold">Dealer & architect inquiry</h2>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">Fields marked * are required.</p>
        <PartnerForm />
      </div>
    </main>
  );
}
