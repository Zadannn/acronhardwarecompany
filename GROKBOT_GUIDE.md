# GROKBOT_GUIDE.md — Operating the Acron catalog

Task playbook for **Grokbot** (or any agent). Each task lists the exact files to touch, so you never need a full-repo scan.
Architecture and conventions are in `CLAUDE.md`.

## 0. Ground rules
- **One source of truth:** `data/products/<sku-lowercase>.json`. The website, sitemap, JSON-LD and every PDF are built from it.
- **Always validate** after editing data: `npm run validate:data` (exit 1 means fix before committing).
- Never edit `public/catalogs/*.pdf` or `public/tds/*.pdf` by hand. Regenerate with `npm run build:catalogs`.
- **Products you add by hand must carry `"manual": true`**, otherwise `npm run data:build` deletes them when it regenerates from the PDFs.
- Images must be owned by Acron, supplied by its factories, or rendered by us. Never use photos from competitor sites or catalogs. Set `image_source`.
- Prices stay hidden unless the owner says otherwise (`src/lib/site.ts → showPrices` **and** per-product `show_price`).
- Commit on a branch (not `main`) with a clear message. CI or Vercel builds run `npm run build`, which validates the data first.

## 1. Add a new SKU (most common)
1. Pick the code. Use the printed code if there is one (`AR-123`, `ARDL-40`, `SG-110`); otherwise follow the scheme in `CLAUDE.md` (`ACR-SP-…`, `ACR-RP-<section>`).
2. Create `data/products/<sku-lowercase>.json`. Copy a sibling from the same sub-category as a template, e.g.:
```json
{
  "sku_code": "AR-007",
  "slug": "ar-007-glass-to-glass-90-hinge-heavy",
  "name": "Glass to Glass 90° Hinge (Heavy)",
  "category": "glass-hardware",
  "sub_category": "shower-hinges",
  "finishes": ["ss-satin", "ss-polish"],
  "material_grade": "SS 304",
  "glass_thickness_mm": { "min": 10, "max": 12 },
  "load_capacity_kg": 45,
  "dimensions_mm": "90 × 55",
  "images": ["/products/ar-007/main.webp"],
  "technical_drawing": null,
  "image_source": "supplier",
  "features": ["Hinge thickness 5 mm", "Material: Stainless Steel 304"],
  "specs": {},
  "variants": [],
  "system_components": [],
  "price_inr": null,
  "price_unit": "pc",
  "show_price": false,
  "source_ref": "manual:2026-12",
  "data_status": "complete",
  "manual": true
}
```
   - `slug` is lowercase kebab: `<sku>-<name words>`, unique.
   - `sub_category` must exist under its category in `data/taxonomy.json`.
   - `finishes` ids must exist in `data/finishes.json`.
3. Add the image: `public/products/<sku-lowercase>/main.webp` (white background, square, at least 900 px). Convert with `npx sharp-cli`, or run `python3 -I scripts/clean-images.py <folder>` to cut it out onto white.
4. Run `npm run validate:data`, then `npm run build:catalogs` (refreshes the PDFs and the new TDS).
5. Commit `data/products/…`, `public/products/…`, `public/catalogs/…` and `public/tds/…`.

## 2. Edit an existing SKU
- **Product has `"manual": true`:** edit its JSON directly.
- **Product was generated from the PDFs (no `manual`):** add an override in `scripts/data/overrides.json → products["<SKU>"]` (e.g. `{ "name": "…", "dimensions_mm": "…" }`), then run `npm run data:build`. Editing the JSON directly also works until the next `data:build`. If you won't regenerate, you can instead add `"manual": true` to lock the file.
- Always finish with `npm run validate:data && npm run build:catalogs`.

## 3. Remove / discontinue a SKU
Delete `data/products/<sku>.json`, `public/products/<sku>/` and `public/tds/<slug>.pdf`, then run `npm run build:catalogs`.
If the SKU came from the PDFs, also add `"<SKU>": { "_discontinued": true }` to the overrides as a note. The generator will re-create it on the next `data:build`, so mark it `manual` + delete, or ask a developer to add a skip list.

## 4. New finish / sub-category / category
- **Finish:** add it to `scripts/data/finishes.json` **and** `data/finishes.json` (`{ "id", "label", "hex", "sheen?" }`), then add the id to `FINISH_IDS` in `src/lib/schema.ts`.
- **Sub-category:** add it to both `taxonomy.json` copies (`scripts/data/` and `data/`). No code change is needed.
- **Category:** add it to both `taxonomy.json` copies and to `CATEGORY_IDS` in `src/lib/schema.ts`. Also add a pillar image in `src/app/page.tsx` (`PILLAR_IMG`) and a catalog entry in `scripts/build-catalogs.ts` (`CATS`) and `src/lib/catalog.ts` (`CATALOGS`).

## 5. Rebuild catalogs
```bash
npm run build:catalogs                 # 4 catalogs + all TDS (≈15 s)
npm run build:catalogs -- --no-tds     # catalogs only
npm run build:catalogs -- --only=AR-001A   # one TDS
```
Needs the `typst` CLI (v0.13+) on PATH. Fonts are bundled in `catalog-templates/fonts/`. The layout lives in `catalog-templates/{lib,catalog,tds}.typ`.

## 6. Company details (phone, email, address, price switch)
Edit **only** `src/lib/site.ts`. The website, JSON-LD and PDFs all read from it. Then run `npm run build:catalogs` so the PDFs pick up the change.

## 7. Railing profile renders
New railing profile with a die drawing: create `public/products/<sku>/section.svg` (filled outline of the cross-section, any units), then run
`npm run images:render -- <sku-lowercase>`. This writes `render.webp`; reference it as `images[0]` with `"image_source": "3d-render"`.

## 8. Pre-push checklist
```bash
npm run validate:data && npm run lint && npm run build && npm run build:catalogs
```
All four must pass. Check `git status` for any stray files.
