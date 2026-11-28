import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";
import { productHref } from "@/lib/format";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/products", "/catalogs", "/partners", "/about", "/contact"].map((p) => ({
    url: `${site.url}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.8,
  }));
  const products = getProducts().map((p) => ({
    url: `${site.url}${productHref(p.slug)}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
    images: p.images.slice(0, 1).map((i) => `${site.url}${i}`),
  }));
  return [...pages, ...products];
}
