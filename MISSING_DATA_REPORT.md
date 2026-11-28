# Missing Data Report (Phase 1)

Priority: 🔴 blocks launch quality · 🟠 degrades UX or catalog · 🟢 nice to have.

## A. Company info
| # | Item | Status |
|---|---|---|
| ✅ 1 | Address | Found on the slim catalog back cover: F-17 Shubhash Chowk, Laxmi Nagar, Delhi-110092 |
| ✅ 2 | WhatsApp number | +91 98101 93200, confirmed as the owner's WhatsApp |
| 🟠 3 | Sales email | Using `sales@acronhardwarecompany.com` (domain mailbox still to be created; the gmail address is the fallback) |
| 🟠 4 | Old domain | The 2022 catalog uses `www.acronhardware.com`. Redirect it or drop it? |
| 🟢 5 | GSTIN, year founded, team and factory photos | For `/about` and trust signals |

## B. Specifications
| # | Range | Gap |
|---|---|---|
| 🔴 6 | Slim profiles (all) | **No SKU codes**, no profile dimensions beyond 16×45 / 25×45, no wall thickness or alloy grade stated (6063-T6 claim removed from the site at the owner's request) |
| ⏸ 7 | Slim price tables (deferred by owner) (pp. 21–23) | The tables are low-contrast images and OCR is unreadable. Only system totals came through (1+1: 3750, 2+1: 8750, 3+1: 16250, 4+1: 21250, 2+2 synchro: 16250, plus a possible fifth value). **Please send an Excel or text price list** |
| 🔴 8 | Spider fittings, patch fittings, routels, fin brackets (2022 pp. 6, 14–16) | No SKU codes printed and no material, finish or price on several items |
| 🟠 9 | Glass hardware (most) | `load_capacity_kg` exists only for floor springs, rollers and the automatic door. `glass_thickness_mm` exists only for hinges, seals and slim systems |
| 🟠 10 | Material grade | Only SS 304 appears. **No SS 316 products**, although the brief's trust strip says "SS 304/316". Confirm whether 316 is offered |
| 🟠 11 | Railing profiles | Weight and dimensions are present, but there is no glass thickness, load or wind rating, finish list or compatible accessories |
| 🟠 12 | Prices are dated 2022 | Confirm whether prices appear on the website (default: **hidden**, quote via WhatsApp) |
| 🟢 13 | Certifications | Competitors print cycle-test claims ("Tested to N cycles"). Acron has none. Do any exist? |

## C. Images
| # | Source | Status |
|---|---|---|
| 🟠 14 | 2022 glass hardware catalog (crops cleaned and centred; still low-res) | 37 unique embedded images, and **36 of 37 are under 500 px**. They are stored as JPEG-2000 (`.jpx`), which browsers can't display, so they must be converted to WebP. Many SKUs have no image of their own (photos are shared or composited). **Studio photos needed, white background, at least 1500 px** |
| 🟠 15 | Slim catalog | Each page is one full-page scan of 1000 px or more. Product shots must be cropped from the scans and will carry the catalog background. `rembg` cleanup helps, but proper renders or photos are better |
| ✅ 16 | Railing | All 66 profiles now have 3D renders made from Acron's own die sections (`image_source: 3d-render`). Installation photos are still wanted |
| 🟠 17 | Application and lifestyle photos | Only the slim catalog has usable interior shots, about 6. The homepage "Applications Showcase" needs 6–10 more |
| ✅ 18 | Logo | Vectorised to `public/brand/*.svg`: a geometric emblem plus a traced wordmark. A designer redraw of the wordmark is still recommended for print |

## D. Decisions (resolved in Phase 2)
1. Prices are stored in JSON and **hidden** on the site (`site.showPrices = false`); inquiries go via WhatsApp.
2. SKU scheme accepted: `ACR-SP-…`, `ACR-RP-<SECNO>`, and printed `AR…` codes normalised.
3. Spigots and studs SG-101…109 are filed under `railing-profiles/railing-accessories`.
4. Floor springs and automatic doors stay under `glass-hardware`.

## E. Image sourcing policy (owner request: use the best web photos)
Product photos found on the web belong to the brands or photographers who took them, even when the product is generic. Publishing them on acronhardwarecompany.com or in the PDFs without a licence risks takedowns and copyright claims, and a photo of a competitor's SKU may not match Acron's actual item. Allowed sources, in order of preference:
1. **Supplier or OEM images.** Acron is an importer, so ask its factories for their product photo packs; these are normally licensed for resale use.
2. **Own photography.** A studio shoot on white of the about 60 hero SKUs.
3. **AI renders.** Generated from Acron's own catalog crops or drawings as reference, so they show the actual geometry. Mark them `image_source: "ai-render"`.
4. **Licensed stock.** Unsplash or Pexels (free licence) for lifestyle and application shots only, never as a product photo.
Each image's origin is recorded in `image_source`.
