/**
 * Validates every data/products/*.json against the Zod schema + cross-file rules.
 * Run: npm run validate:data   (exit 1 on any error — run before build/commit)
 */
import fs from "node:fs";
import path from "node:path";
import { FinishSchema, ProductSchema, TaxonomySchema } from "../src/lib/schema";

const ROOT = path.resolve(__dirname, "..");
const dir = path.join(ROOT, "data/products");
const tax = TaxonomySchema.parse(JSON.parse(fs.readFileSync(path.join(ROOT, "data/taxonomy.json"), "utf8")));
FinishSchema.array().parse(JSON.parse(fs.readFileSync(path.join(ROOT, "data/finishes.json"), "utf8")));
const subs = new Map(tax.categories.map((c) => [c.id, new Set(c.sub_categories.map((s) => s.id))]));

const errors: string[] = [];
const warn: string[] = [];
const skus = new Set<string>();
const slugs = new Set<string>();
const status: Record<string, number> = {};

for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  } catch (e) {
    errors.push(`${f}: invalid JSON (${(e as Error).message})`);
    continue;
  }
  const r = ProductSchema.safeParse(raw);
  if (!r.success) {
    errors.push(`${f}: ${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
    continue;
  }
  const p = r.data;
  if (skus.has(p.sku_code)) errors.push(`${f}: duplicate sku_code ${p.sku_code}`);
  if (slugs.has(p.slug)) errors.push(`${f}: duplicate slug ${p.slug}`);
  skus.add(p.sku_code);
  slugs.add(p.slug);
  if (!subs.get(p.category)?.has(p.sub_category)) errors.push(`${f}: sub_category "${p.sub_category}" not in taxonomy for ${p.category}`);
  for (const img of [...p.images, ...(p.technical_drawing ? [p.technical_drawing] : [])]) {
    if (!fs.existsSync(path.join(ROOT, "public", img))) errors.push(`${f}: missing file public${img}`);
  }
  if (!p.images.length) warn.push(`${p.sku_code}: no image`);
  status[p.data_status] = (status[p.data_status] ?? 0) + 1;
}

console.log(`Validated ${skus.size} products · status ${JSON.stringify(status)} · ${warn.length} warnings`);
if (process.argv.includes("--verbose")) warn.forEach((w) => console.log("  warn", w));
if (errors.length) {
  errors.forEach((e) => console.error("  ✗", e));
  process.exit(1);
}
console.log("✓ data OK");
