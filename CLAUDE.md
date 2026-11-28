# CLAUDE.md — Acron Hardware Company

Website and PDF catalogs for **Acron Hardware Company** (https://acronhardwarecompany.com): glass hardware, slim aluminium profiles and glass railing profiles. Day-to-day SKU tasks: follow `GROKBOT_GUIDE.md`. Read `AGENTS.md` too, because Next.js 16 has breaking changes and its docs are in `node_modules/next/dist/docs/`.

## Stack
- Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript · Tailwind CSS 4
- shadcn/ui (`radix-nova` style, components in `src/components/ui/`). Add new ones with `npx shadcn@latest add <name>`.
- Zod 4 (schema) · Fuse.js (client search) · Typst 0.13+ CLI (PDF catalogs and TDS)
- Python 3 + PyMuPDF + Tesseract for catalog extraction (scripts only, not at runtime)

## Single source of truth
```
data/products/<sku-slug>.json   one file per SKU (213 at last build), validated by src/lib/schema.ts
data/taxonomy.json              categories → sub_categories (ids + labels)
data/finishes.json              finish ids → label + swatch hex
public/products/<sku-slug>/     main.webp (photo) · drawing.webp · section.svg + render.webp (railing 3D render)
public/brand/                   acron-logo.svg, -light, -compact, acron-mark.svg (vectorised logo)
src/lib/site.ts                 company info, WhatsApp, address, global showPrices switch
```
Pages and catalogs **only** read data through `src/lib/products.ts` (`getProducts`, `getProduct`, `getTaxonomy`, `getFinishes`)
and `src/lib/catalog.ts` (labels, client summaries, TDS/catalog file paths). Never hard-code product facts in components.

## Site map (src/app)
`/` home · `/products` (client `ProductBrowser`: facets + Fuse search, URL-synced `?category=&sub=cat/sub&finish=&glass=&material=&q=`) ·
`/products/[slug]` (gallery, specs, `InquiryPanel` → WhatsApp, TDS link if `public/tds/<slug>.pdf` exists, Product JSON-LD) ·
`/catalogs` (links `public/catalogs/*.pdf` when present) · `/partners` (form → WhatsApp/mailto, no backend) · `/about` · `/contact` ·
`sitemap.ts`, `robots.ts`, `opengraph-image.tsx`. Organization JSON-LD in `layout.tsx`.
Next 16 Cache Components is on: no `new Date()`/`Math.random()` in server components; `params` is a Promise.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Runs `validate:data` first (prebuild), then `next build` |
| `npm run validate:data` | Zod-validates every product JSON, plus duplicate, taxonomy and image-exists checks |
| `npm run data:build` | Regenerates products from the raw PDFs (needs `reference_assets/`; see below) |
| `npm run images:render` | three.js + headless Chromium: extrudes each `section.svg` (railing + slim parts) into `render*.webp` (re-run `data:build` afterwards) |
| `npm run images:enhance` | EDSR super-resolution + rembg studio cut-out of catalog photos → `main.webp` (needs `.models/EDSR_x2.pb`; run **after** `data:build`, which resets photos) |

**Full image/data rebuild order:** `data:build` → `images:render` → `data:build` → `images:enhance` → `build:catalogs`.
| `npm run build:catalogs` | Typst → `public/catalogs/*.pdf` + `public/tds/<slug>.pdf` (flags: `-- --no-tds`, `-- --only=SKU`) |
| `npm run lint` | ESLint |

## Product schema (key fields)
`sku_code` (e.g. `AR-001A`, `ARDL-19`, `SG-101`, `ACR-RP-3498`, `ACR-SP-SLD-2S1F`) · `slug` · `name` ·
`category` (`glass-hardware` | `slim-profiles` | `railing-profiles`) · `sub_category` (must exist in taxonomy) ·
`finishes[]` (ids from finishes.json) · `material_grade` · `glass_thickness_mm {min,max}` · `load_capacity_kg` ·
`dimensions_mm` (string) · `images[]` · `technical_drawing` · `image_source` · `features[]` · `specs{}` ·
`variants[] {label, finish?, price_inr}` · `system_components[]` · `weight_kg_per_12ft {min,max}` · `price_inr` ·
`price_unit` (`pc`|`ft`|`set`|`length`) · `show_price` · `source_ref` (`pdf#page`) · `data_status` · `manual?`

Prices are stored but hidden: a price renders only if `site.showPrices && product.show_price`.

## SKU code scheme
- Glass hardware: the printed catalog codes, normalised (`AR 001A` → `AR-001A`; floor-spring combo packs get `-CP`)
- Spigots and railing connectors: `SG-101`…`SG-109`
- Railing profiles: `ACR-RP-<die section no>`
- Slim systems: `ACR-SP-<SYSTEM>[-<CONFIG>]`; profile parts: `ACR-SP-P<size>-<part>`

## Adding or editing products
1. **Hand-added SKU:** create `data/products/<sku-lowercase>.json` with `"manual": true`, put images in `public/products/<sku-lowercase>/`, then run `npm run validate:data`. The generator never touches files marked `manual`.
2. **Fixing a parsed SKU:** add field overrides to `scripts/data/overrides.json → products[SKU]`, then run `npm run data:build`. Do not edit generated JSON directly, because the next regeneration overwrites it.
3. **New category or finish:** edit `scripts/data/taxonomy.json` or `finishes.json` (copied into `data/` on `data:build`), and update the `CategoryId`/`FinishId` enums in `src/lib/schema.ts`.

## Data pipeline (Python)
- `scripts/extract_catalogs.py`: PDFs → `extracted/<doc>/` (OCR text, tables, images, page renders)
- `scripts/audit_extract.py`: summary → `extracted/audit.json`
- `scripts/build_products.py`: OCR word positions + table rules + vector text → product JSON and images (OCR cached in `extracted/_ocr_cache/`)
- Run Python with `python3 -I`. Needs `pip install pymupdf pillow numpy` and `apt install tesseract-ocr potrace`.
- `reference_assets/` (raw PDFs from Google Drive) and `extracted/` are **gitignored**, so re-download them before running `data:build`. The direct download is `https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t`; file IDs are listed in `PRODUCT_AUDIT.md`.

## Catalog engine (Typst)
`scripts/build-catalogs.ts` validates the product data, converts WebP to JPEG in `.catalog-cache/` (Typst can't read WebP), writes
per-catalog JSON, then runs `typst compile` on `catalog-templates/catalog.typ` (cover, TOC, H1 category / H2 sub-category,
3-column SKU cards) and `tds.typ` (one page per SKU). Shared tokens and components are in `catalog-templates/lib.typ`, and
fonts are in `catalog-templates/fonts/`. Company info comes from `src/lib/site.ts`. The generated PDFs are committed.

## Design rules (approved; full spec in DESIGN_TOKENS.md)
- One light theme. Tokens live in `src/app/globals.css` (`--primary` Acron red `#D4141C`, `--surface`, `--graphite`, `--whatsapp`).
- Fonts: Manrope (headings, `font-heading`), Inter (body), JetBrains Mono (SKUs and spec values, `.spec-value`).
- 4px radius, 1px hairline borders, no heavy shadows, `.eyebrow` labels with a red left rule.
- Red is for CTAs and active states only. WhatsApp green is only for WhatsApp actions.

## Conventions
- Server components by default; fs access only in `src/lib/products.ts` (`server-only`).
- Company contact details come from `src/lib/site.ts`, never inline strings.
- Domain is always `https://acronhardwarecompany.com` (canonical, OG, JSON-LD, sitemap).
- Keep `data_status` honest: use `needs-review` for inferred codes, `partial` when specs are missing.
- Image provenance goes in `image_source` (`catalog-crop`, `3d-render`, `supplier`, `own-photo`, ...). Only use images Acron owns or
  has a licence for, never competitor/brand photos (see MISSING_DATA_REPORT.md §E). Bad crops: tune `crop_frac` in overrides.json.

## Open items
See `MISSING_DATA_REPORT.md`: slim SKU dimensions, studio photography. SS 304 only (no 316); 6063-T6 claim removed.
