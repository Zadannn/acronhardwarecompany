# Proposed Design Tokens (awaiting approval)

**Direction:** architectural, precision-engineered minimalism. The layout follows ozone.in's model: a white canvas, a strict grid, spec tables and category tiles. Acron's **signal red**, sampled from the logo (`#F6020E` as scanned), is used **sparingly** for CTAs, active states and SKU tags. Warm metallic neutrals echo the finish range (Bright Gold, Champagne, Rose Gold, Black Matt).

## Color (Tailwind / shadcn CSS variables)
| Token | Hex | Use |
|---|---|---|
| `--background` | `#FFFFFF` | Page |
| `--surface` | `#F6F7F8` | Cards, spec-table zebra rows, section bands |
| `--border` | `#E3E5E8` | Hairline 1 px borders (the "crisp" look) |
| `--foreground` | `#0E1116` | Body and headings (near-black, matches Black Matt) |
| `--muted-foreground` | `#5B6470` | Captions, spec labels |
| `--graphite` | `#1C2128` | Footer, dark hero bands, Typst cover |
| `--primary` (Acron Red) | `#D4141C` | CTAs, links, active filters. Darkened from the logo red to reach 4.9:1 contrast on white |
| `--primary-hover` | `#B00F16` | Hover and pressed states |
| `--whatsapp` | `#1FA855` | WhatsApp inquiry button only |
| `--metal-steel` | `#B8BEC6` → `#8E959E` | Gradient accent rule and "SS 304" badges |

**Finish swatches** (used on the website and as Typst finish dots, one map from `data/finishes.json`):
Black Matt `#1A1A1A` · Bright Gold `#D4AF37` · Gold Brush `#C2A15B` · Rose Gold Brush `#C48B7A` · Champagne Brush `#CDB894` · SS Satin `#C9CDD2` · SS Polish `#E6E9EC` (with a sheen gradient) · Silver Anodised `#BFC3C7`.

Dark mode: none for the website. B2B buyers print and compare in daylight, and one theme keeps the catalog and website identical.

## Typography (Google Fonts via `next/font`; the same families embedded in Typst)
| Role | Font | Spec |
|---|---|---|
| Display and headings | **Manrope** 600/700 | Geometric and engineered without feeling cold. H1 48/56 (mobile 34/40), tracking −0.02em |
| Body and UI | **Inter** 400/500 | 16/26 body, 14/20 UI |
| SKU, dimensions, spec values | **JetBrains Mono** 500 | 13–14 px with tabular numbers, for example `AR-001A`, `25×45 mm` |
| Eyebrow labels | Inter 600, 12 px, uppercase, +0.12em tracking | "GLASS HARDWARE", "SS 304" |

## Shape and spacing
- Radius: `--radius: 4px`, with 2px on badges. Square, engineered edges rather than the soft SaaS look.
- 8 px spacing grid. Container max width 1280px with 16 px gutters on mobile and 32 px on desktop.
- Elevation: borders instead of shadows. A single `shadow-sm` on hover for product cards.
- Product images: 4:3 tiles on `--surface` with a 1 px border, objects centred with 12% padding (matching the `rembg` white-background output).

## Signature details
- A 2 px red rule on the left of section eyebrows (taken from the Acron catalog's red header bar).
- Spec tables use mono values, 1 px row dividers and zebra rows on `--surface`.
- Catalog-hub cards look like A4 thumbnails (1:1.414 ratio) with page count and file size.
