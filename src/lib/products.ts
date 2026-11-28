import "server-only";
import fs from "node:fs";
import path from "node:path";
import { FinishSchema, ProductSchema, TaxonomySchema, type Finish, type Product, type Taxonomy } from "./schema";

const DATA = path.join(process.cwd(), "data");

let _products: Product[] | null = null;

/** All products, validated. Throws at build time if any JSON is invalid. */
export function getProducts(): Product[] {
  if (_products) return _products;
  const dir = path.join(DATA, "products");
  _products = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const res = ProductSchema.safeParse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
      if (!res.success) throw new Error(`Invalid product ${f}: ${res.error.message}`);
      return res.data;
    });
  return _products;
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

export function getFinishes(): Finish[] {
  return FinishSchema.array().parse(JSON.parse(fs.readFileSync(path.join(DATA, "finishes.json"), "utf8")));
}

export function getTaxonomy(): Taxonomy {
  return TaxonomySchema.parse(JSON.parse(fs.readFileSync(path.join(DATA, "taxonomy.json"), "utf8")));
}
