import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { JsonLd, webPageLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { CATALOGS, fileSizeMB, publicFileExists } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Catalog Downloads",
  description: "Download Acron PDF catalogs: Glass Hardware, Slim Aluminium Profile Systems, Glass Railing Profiles and the Master Catalog.",
  alternates: { canonical: "/catalogs" },
};

export default function CatalogsPage() {
  const products = getProducts();
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
      <JsonLd
        data={webPageLd({
          type: "CollectionPage",
          path: "/catalogs",
          name: "Catalog Downloads",
          description: "Download Acron PDF catalogs: Glass Hardware, Slim Aluminium Profile Systems, Glass Railing Profiles and the Master Catalog.",
        })}
      />
      <p className="eyebrow">Download center</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Catalogs</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Print-ready A4 catalogs generated from the same product data as this website, so codes, finishes and specifications always match.
      </p>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {CATALOGS.map((c) => {
          const ready = publicFileExists(c.file);
          const n = c.id === "master" ? products.length : products.filter((p) => p.category === c.id).length;
          return (
            <li key={c.id} className="flex flex-col rounded-md border bg-card">
              <div className="relative m-4 mb-0 flex aspect-[1/1.414] flex-col justify-between overflow-hidden rounded-sm border bg-gradient-to-br from-white to-surface p-5">
                <div className="h-1 w-10 bg-primary" />
                <div>
                  <FileText className="mb-3 size-6 text-muted-foreground" />
                  <p className="font-heading text-lg leading-tight font-bold">{c.title}</p>
                  <p className="spec-value mt-2 text-xs text-muted-foreground">{n} SKUs · A4 PDF</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-4 p-4">
                <p className="text-sm text-muted-foreground">{c.blurb}</p>
                {ready ? (
                  <Button asChild className="mt-auto">
                    <a href={c.file} download><Download className="size-4" /> Download · {fileSizeMB(c.file)} MB</a>
                  </Button>
                ) : (
                  <Button asChild variant="outline" className="mt-auto">
                    <a href={whatsappLink(`Please send me the ${c.title}.`)} target="_blank" rel="noopener"><WhatsAppIcon className="size-4" /> Request on WhatsApp</a>
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
