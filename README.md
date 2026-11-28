# Acron Hardware Company — website & catalog engine

Production website and automated PDF catalogs for **[acronhardwarecompany.com](https://acronhardwarecompany.com)**: glass hardware, slim aluminium profile systems and glass railing profiles.

- **Website:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · shadcn/ui · Fuse.js search
- **Data:** 213 SKUs in `data/products/*.json`, validated with Zod (`src/lib/schema.ts`)
- **Catalogs:** Typst → print-ready A4 PDFs in `public/catalogs/`, plus a single-page TDS per SKU in `public/tds/`

## Quick start
```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # validates data, then builds the site
```

## Scripts
| Script | Purpose |
|---|---|
| `npm run dev` / `build` / `start` / `lint` | Standard Next.js |
| `npm run validate:data` | Zod + taxonomy + image checks on every product (runs automatically before `build`) |
| `npm run build:catalogs` | Typst: 4 catalogs + 213 technical data sheets (needs the `typst` CLI) |
| `npm run data:build` | Regenerate products from the raw catalog PDFs (`reference_assets/`, not in git) |
| `npm run images:render` | 3D renders of railing profiles from their die sections (headless Chromium + three.js) |
| `npm run images:enhance` | AI upscale (EDSR) + studio cut-out of catalog photos (see script header for model download) |
| `python3 -I scripts/clean-images.py` | Optional: rembg cut-out for new supplier photos dropped in a folder |

## Requirements
- Node.js 20+
- [Typst](https://github.com/typst/typst/releases) **v0.13+** on PATH, for `build:catalogs` only
- Optional, for the data pipeline: Python 3.11+, `pip install pymupdf pillow numpy scipy`, `apt install tesseract-ocr potrace`, and Playwright Chromium for `images:render`

## Pages
`/` · `/products` (faceted filters + instant SKU search) · `/products/[slug]` (gallery, drawing, specs, finish picker → WhatsApp bulk inquiry, TDS download) · `/catalogs` · `/partners` · `/about` · `/contact`.
SEO: canonical URLs, `sitemap.xml`, `robots.txt`, OpenGraph image, and JSON-LD for Organization, Product, BreadcrumbList and HardwareStore.

## Project layout
```
data/                      products/*.json, taxonomy.json, finishes.json   ← single source of truth
src/lib/                   schema.ts (Zod), products.ts (loader), catalog.ts, site.ts (company info)
src/app/                   pages, sitemap.ts, robots.ts, opengraph-image.tsx
src/components/            product-browser, inquiry-panel, product-gallery, ui/ (shadcn)
catalog-templates/         lib.typ, catalog.typ, tds.typ, fonts/
scripts/                   build-catalogs.ts, validate-products.ts, build_products.py, render-sections.mjs, ...
public/                    brand/ (SVG logos), products/<sku>/, catalogs/, tds/
```

## Deploying
Any Node host works (Vercel, Netlify, a VPS). The PDFs are committed, so hosts don't need Typst. Re-run `npm run build:catalogs` locally after any data change and commit the regenerated PDFs.

## Docs
- `CLAUDE.md`: architecture and conventions, for AI agents and developers
- `GROKBOT_GUIDE.md`: step-by-step playbook for adding or editing SKUs and rebuilding catalogs
- `PRODUCT_AUDIT.md`, `MISSING_DATA_REPORT.md`, `DESIGN_TOKENS.md`: Phase 1 audit, open data gaps, design system
