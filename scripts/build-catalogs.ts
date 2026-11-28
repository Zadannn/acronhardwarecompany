/**
 * PDF catalog engine (Typst). Reads data/products/*.json (Zod-validated) and writes:
 *   public/catalogs/acron-{glass-hardware,slim-profiles,railing-profiles,master-catalog}.pdf
 *   public/tds/<slug>.pdf   (single-page technical data sheet per SKU)
 * Usage: npm run build:catalogs            (everything)
 *        npm run build:catalogs -- --no-tds (catalogs only)  | -- --only=AR-001A (one TDS)
 * Needs the `typst` CLI (>=0.13) on PATH — see README. Images are converted WebP -> JPEG into .catalog-cache/.
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { FinishSchema, ProductSchema, TaxonomySchema, type Product } from "../src/lib/schema";
import { site } from "../src/lib/site";

const run = promisify(execFile);
const ROOT = path.resolve(__dirname, "..");
const CACHE = path.join(ROOT, ".catalog-cache");
const args = process.argv.slice(2);
const noTds = args.includes("--no-tds");
const only = args.find((a) => a.startsWith("--only="))?.split("=")[1];

const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const products: Product[] = fs
  .readdirSync(path.join(ROOT, "data/products"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => ProductSchema.parse(readJson(`data/products/${f}`)))
  .sort((a, b) => a.sku_code.localeCompare(b.sku_code, undefined, { numeric: true }));
const tax = TaxonomySchema.parse(readJson("data/taxonomy.json"));
const finishList = FinishSchema.array().parse(readJson("data/finishes.json"));
const finishes = Object.fromEntries(finishList.map((f) => [f.id, f]));

const glass = (r: Product["glass_thickness_mm"]) => (r ? (r.min === r.max ? `${r.min} mm` : `${r.min}–${r.max} mm`) : null);
const subLabel = (p: Product) =>
  tax.categories.find((c) => c.id === p.category)?.sub_categories.find((s) => s.id === p.sub_category)?.label ?? p.sub_category;
const catLabel = (id: string) => tax.categories.find((c) => c.id === id)?.label ?? id;

function specs(p: Product): [string, string][] {
  const rows: [string, string | null | undefined][] = [
    ["Material", p.material_grade],
    ["Glass", glass(p.glass_thickness_mm)],
    ["Load", p.load_capacity_kg ? `up to ${p.load_capacity_kg} kg` : null],
    ["Weight/12 ft", p.weight_kg_per_12ft ? `${p.weight_kg_per_12ft.min}–${p.weight_kg_per_12ft.max} kg` : null],
    ["Dimensions", p.dimensions_mm],
    ["Finishes", p.finishes.map((f) => finishes[f]?.label).filter(Boolean).join(", ") || null],
    ...Object.entries(p.specs).filter(([k]) => !["Weight / 12 ft"].includes(k)),
  ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}

/** WebP/PNG -> flattened JPEG in .catalog-cache (Typst 0.13 cannot read WebP). Returns Typst root-relative path. */
async function jpg(webPath: string | null | undefined, w = 900): Promise<string | null> {
  if (!webPath) return null;
  const src = path.join(ROOT, "public", webPath);
  if (!fs.existsSync(src)) return null;
  const rel = path.join(".catalog-cache/img", webPath.replace(/^\/products\//, "").replace(/\.\w+$/, ".jpg"));
  const out = path.join(ROOT, rel);
  if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await sharp(src).flatten({ background: "#ffffff" }).resize({ width: w, height: w, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(out);
  }
  return "/" + rel.split(path.sep).join("/");
}

const meta = (title: string, subtitle: string, count: number, cover: string | null) => ({
  title,
  subtitle,
  count,
  cover,
  company: site.name,
  site: site.url.replace("https://", ""),
  phone: site.phone,
  email: site.email,
  address: `${site.address.street}, ${site.address.city} – ${site.address.postalCode}, India`,
  roles: site.roles.join(" · "),
  edition: new Date().getFullYear().toString(),
  generated: new Date().toISOString().slice(0, 10),
});

async function card(p: Product) {
  return { sku: p.sku_code, name: p.name, image: await jpg(p.images[0], 700), finishes: p.finishes, specs: specs(p) };
}

const OPENERS: Record<string, string> = {
  "glass-hardware": "/products/acr-sp-shw-1h1f/main.webp",
  "slim-profiles": "/products/acr-sp-sld-3s1f/main.webp",
  "railing-profiles": "/products/acr-sp-dbl/main.webp",
};

async function catalogData(cats: string[], title: string, subtitle: string, cover: string) {
  const sections = [];
  for (const c of tax.categories.filter((c) => cats.includes(c.id))) {
    const subs = [];
    for (const s of c.sub_categories) {
      const list = products.filter((p) => p.category === c.id && p.sub_category === s.id);
      if (list.length) subs.push({ label: s.label, products: await Promise.all(list.map(card)) });
    }
    sections.push({ label: c.label, blurb: c.blurb, image: await jpg(OPENERS[c.id], 1800), count: subs.reduce((n, s) => n + s.products.length, 0), subs });
  }
  const count = sections.reduce((n, s) => n + s.count, 0);
  return { meta: meta(title, subtitle, count, await jpg(cover, 1600)), finishes, finish_list: finishList, sections };
}

async function typst(template: string, dataFile: string, out: string) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await run("typst", ["compile", "--root", ROOT, "--font-path", path.join(ROOT, "catalog-templates/fonts"), "--input", `data=/${path.relative(ROOT, dataFile)}`, path.join(ROOT, template), out]);
}

async function pool<T>(items: T[], n: number, fn: (t: T) => Promise<void>) {
  const q = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()!); }));
}

async function main() {
  try {
    await run("typst", ["--version"]);
  } catch {
    console.error("✗ typst CLI not found. Install: https://github.com/typst/typst/releases (v0.13+), then re-run.");
    process.exit(1);
  }
  fs.mkdirSync(CACHE, { recursive: true });
  const t0 = Date.now();

  if (!only) {
    const CATS = [
      { file: "acron-glass-hardware", cats: ["glass-hardware"], title: "Glass Hardware", sub: "SS 304 hinges, patch fittings, floor springs, locks, handles, connectors & spider systems", cover: "/products/acr-sp-shw-1h1f/main.webp" },
      { file: "acron-slim-profiles", cats: ["slim-profiles"], title: "Slim Profile Systems", sub: "Ultra-slim 16×45 & 25×45 aluminium systems for swing, sliding, folding & shower partitions", cover: "/products/acr-sp-sld-2s1f/main.webp" },
      { file: "acron-railing-profiles", cats: ["railing-profiles"], title: "Glass Railing Profiles", sub: "Aluminium top rails & base shoes, SS 304 spigots and connectors", cover: "/products/acr-sp-dbl/main.webp" },
      { file: "acron-master-catalog", cats: tax.categories.map((c) => c.id), title: "Master Catalog", sub: "Glass hardware · Slim aluminium profiles · Glass railing profiles", cover: "/products/acr-sp-hng/main.webp" },
    ];
    for (const c of CATS) {
      const dataFile = path.join(CACHE, `${c.file}.json`);
      fs.writeFileSync(dataFile, JSON.stringify(await catalogData(c.cats, c.title, c.sub, c.cover)));
      const out = path.join(ROOT, "public/catalogs", `${c.file}.pdf`);
      await typst("catalog-templates/catalog.typ", dataFile, out);
      console.log(`✓ ${path.relative(ROOT, out)}  ${(fs.statSync(out).size / 1048576).toFixed(1)} MB`);
    }
  }

  if (!noTds) {
    const list = only ? products.filter((p) => p.sku_code === only) : products;
    fs.mkdirSync(path.join(CACHE, "tds"), { recursive: true });
    await pool(list, 4, async (p) => {
      const data = {
        meta: meta("Technical Data Sheet", "", 1, null),
        finishes,
        product: {
          sku: p.sku_code,
          name: p.name,
          url: `/products/${p.slug}`,
          category: catLabel(p.category),
          sub_label: subLabel(p),
          image: await jpg(p.images[0], 1100),
          drawing: await jpg(p.technical_drawing && p.technical_drawing !== p.images[0] ? p.technical_drawing : null, 1100),
          specs: [["SKU", p.sku_code], ["Category", `${catLabel(p.category)} / ${subLabel(p)}`], ...specs(p)],
          features: p.features,
          components: p.system_components,
          finishes: p.finishes,
        },
      };
      const dataFile = path.join(CACHE, "tds", `${p.slug}.json`);
      fs.writeFileSync(dataFile, JSON.stringify(data));
      await typst("catalog-templates/tds.typ", dataFile, path.join(ROOT, "public/tds", `${p.slug}.pdf`));
    });
    console.log(`✓ ${list.length} technical data sheets -> public/tds/`);
  }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

main().catch((e) => {
  console.error(e.stderr || e);
  process.exit(1);
});
