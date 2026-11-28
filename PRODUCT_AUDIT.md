# Product Audit and Proposed Taxonomy (Phase 1)

Generated from `extracted/` (by `scripts/extract_catalogs.py` and `scripts/audit_extract.py`). Raw PDFs live in `reference_assets/`, which is gitignored.

## 1. Source inventory

| Folder | File | Pages | Text layer | Role |
|---|---|---|---|---|
| AHC present catalogues | Acron Catalog 2022 (2).pdf | 21 | Mixed: specs are baked into images, so OCR was required | **Acron, glass hardware** (price list) |
| AHC present catalogues | ACRON_SLIM_PROFILE_CATALOGUE_REVISED_2026.pdf | 24 | None (full-page scans), OCR only | **Acron, slim profiles** |
| AHC present catalogues | RAILING-ACRON.pdf | 7 | Raster drawings plus vector text | **Acron, railing profiles** (die drawings) |
| Other brand catalogue | Catalogue 2024.pdf (Perfex, "A Class for Glass") | 60 | None | Competitor reference |
| Other brand catalogue | 8.1-HONNEX PRICE LIST.pdf | 28 | None | Competitor reference |
| Other brand catalogue | HONNEX -SLIM-PRICE LIST.pdf | 20 | None | Competitor reference |

**Company facts found in the catalogs:** phone `9810193200` (slim catalog footer), email `acronhardwarecompany@gmail.com`, and the line "Manufacturer · Importer · Wholesaler · Distributor". The catalogs also claim "40K+ happy customers" and "8+ years of trust". The 2022 catalog gives the website as `www.acronhardware.com`, which differs from the new domain. Page 20 of the 2022 catalog lists a dealer network across 22 Indian states and union territories.

## 2. Proposed taxonomy (`category` → `sub_category`)

### `glass-hardware`: about 75 SKUs (source: 2022 catalog)
| sub_category | Catalog page | SKUs detected | Notes |
|---|---|---|---|
| `floor-springs` | 2–4 | AR 75, AR 8000, AR 9000, plus Gold, Rose Gold and Black variants; springs-only and SS304 cover plates | Load 60–150 kg; door width 700–1100 mm |
| `pivots` | 4 | Top/Bottom arm pivot (MS) | No SKU code printed |
| `shower-hinges` | 5 | AR 001, 001A, 002, 003, 004, 005, 006 | SS304, 5 mm hinge, 8–10 mm glass, Satin and Polish prices |
| `patch-fittings` | 6 | about 9 items (top/bottom patch, over-panel connectors, with fin) | Codes unreadable in OCR |
| `sliding-systems` | 7–8 | AR-022 (80 kg), AR-024 (60 kg), ARSR-002, AR-012, ARDL-19/20 sliding locks | Hardware kits for frameless sliding |
| `glass-door-locks` | 9 | ARDL 27, 29–35, plus mortise lock with handle | |
| `glass-connectors-clamps` | 10–11 | AR 1200–1206, AR 528C–530, AR 613–619 | SS304, 3 mm; 90°, 135° and 180° variants |
| `shower-accessories` | 12 | Reinforcing bar, pipe connectors, magnet, side and F seals (AR SE214), AR 07/08/010 | For 10 and 12 mm glass |
| `door-handles` | 13 | AR 4112 (A/B/C), 4113–4115, 4153 (A/B), 4154, AR 503–505 | Hole-to-hole 152–900 mm, Satin and Glossy |
| `spider-fittings` | 14–16 | 1, 2, 3 and 4-way with and without fin, routels, fin brackets, splice plates | **No SKU codes printed** |
| `sliding-tracks` | 17 | AR-SCH-1/2, AR 44T, wall and glass track clamps | Aluminium |
| `automatic-doors` | 19 | AR 150-S, AR 150-D | Full specification table available (150 kg, 24 V DC, rail 2–4 m) |

### `slim-profiles`: 14 systems plus about 6 profile components (source: slim catalog 2026)
| sub_category | Pages | Items |
|---|---|---|
| `swing-door-systems` | 5–7 | Hinge door, pivot door (150 kg, biometric lock), double door (floor spring, 150 kg) |
| `sliding-systems` | 9–16, 21–23 | 1+1 fix, 2+1, 3+1 and 4+1 telescopic (soft close, 100 kg), 2 inverted + 2 fix synchro, moving wall 4+0 |
| `folding-systems` | 8 | Slide-n-fold (80 kg) |
| `shower-enclosures` | 17–19 | Hinge shower door, door + fix (80 kg) |
| `ghost-fitting` | 3 | Frameless, trackless "invisible door" |
| `profile-components` | all | 25×45 door jamb, 25×45 horizontal with clip, 25×45 vertical, 25×45 divider, 16×45 vertical and horizontal |

Finishes: Black Matt, Bright Gold, Gold Brush, Rose Gold Brush, Champagne Brush. Glass thickness is 10 mm. The catalog prints no SKU codes; see the proposed scheme below.

### `railing-profiles`: 66 aluminium sections (source: RAILING-ACRON.pdf)
| sub_category | Pages | Count | Data available |
|---|---|---|---|
| `top-rails` (handrail caps) | 1–3 | 25 | SEC NO, weight range in kg per 12 ft, key dimensions |
| `base-shoes` (bottom channels) | 4–7 | 41 | Same as above |
| `railing-accessories` *(proposed)* | 2022 p.18 | 9 | SG 101–109 spigots (round/square), handrail connectors, studs |

The drawings are a **raster scan (about 190 dpi) with vector dimension text**. The green die sections are traced with potrace (`section.svg`) and extruded into 3D renders (`render.webp`).

## 3. Proposed SKU code scheme (only for products with no printed code)
- Glass hardware: keep the printed `AR`/`ARDL`/`ARSR` codes, normalised to `AR-001A` and `ARDL-19`.
- Railing: `ACR-RP-<SECNO>`, for example `ACR-RP-3498`.
- Slim systems: `ACR-SP-<SYSTEM>-<CONFIG>`, for example `ACR-SP-SLD-2S1F` or `ACR-SP-PIV-01`.
- Spider and patch items with no printed code: `ACR-GH-SPD-01…`. **Needs your confirmation.**

## 4. Proposed schema additions (beyond the brief)
`weight_kg_per_12ft` (railing), `price_inr` with a `show_price` flag (every Acron catalog is a price list), `variants[]` (for example Satin and Polish at different prices), `system_components[]` (slim-profile material lists), `features[]`, `source_ref` (pdf#page for traceability), and `data_status: complete | partial | needs-review`.

## 5. Competitor and UX observations
- **Perfex 2024:** a gold, grey and white luxury palette. Profile pages pair numbered elevation drawings with section drawings and a finish-swatch strip at the top right. This pattern is worth adopting.
- **Honnex:** product photo, elevation drawing and an exploded "Profiles & Accessories" grid with codes. Pages are dense but very scannable.
- **Acron today:** red and black, photo-led, with "Material List / Finishes / Features" blocks. This block structure is strong and maps directly onto the schema.

## Drive file IDs (for re-downloading into reference_assets/)
| File | ID |
|---|---|
| AHC present catalogues/Acron Catalog 2022 (2).pdf | 1TCgskOzyN-zcgM-e9wx51-4FXhwSYbG7 |
| AHC present catalogues/RAILING-ACRON.pdf | 1NT8mVoFrdxFSCTqIigdUvpypH9n7zTMf |
| AHC present catalogues/ACRON_SLIM_PROFILE_CATALOGUE_REVISED_2026.pdf | 16hQ1bOThP0SBRpIgVRX0icoaHpcTYdXs |
| Other brand catalogue (for reference)/Catalogue 2024.pdf | 1skCQSsDvgNZ7Hj0Ai8uHm0RZUD7SFlI5 |
| Other brand catalogue (for reference)/HONNEX -SLIM-PRICE LIST.pdf | 1mKjFdyW62X5pNqw-Ua7wj04hwrB-qgU3 |
| Other brand catalogue (for reference)/8.1-HONNEX PRICE LIST.pdf | 1kYPCYfgaZS7-s5z64vIvKBW5Cm4X9NV6 |
