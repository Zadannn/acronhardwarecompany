#!/usr/bin/env python3
"""Extract text, tables and images from Acron catalog PDFs (PyMuPDF + Tesseract OCR fallback).

Usage: python3 -I scripts/extract_catalogs.py [SRC_DIR] [OUT_DIR] [--refs]
  SRC_DIR default: reference_assets/AHC present catalogues
  OUT_DIR default: extracted/
  --refs   also process competitor catalogs (text only, low-res page thumbs for style audit)

Output per PDF (extracted/<slug>/):
  content.md        page-by-page Markdown (OCR text + native tables as MD)
  pages.json        structured: [{page, source, text(ocr), native_text, tables[], images[]}]
  images/           embedded images (>=120px) as PNG/JPG, named p<page>_<n>.<ext>
  pages/            full-page renders at 150 dpi (needed for scanned catalogs)
"""
import json, re, sys, hashlib
from pathlib import Path
import pymupdf

MIN_IMG_PX = 120
RENDER_DPI = 150
OCR_DPI = 300


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def table_to_md(rows):
    rows = [[(c or "").replace("\n", " ").strip() for c in r] for r in rows if r]
    if not rows:
        return ""
    w = max(len(r) for r in rows)
    rows = [r + [""] * (w - len(r)) for r in rows]
    out = ["| " + " | ".join(rows[0]) + " |", "|" + "---|" * w]
    out += ["| " + " | ".join(r) + " |" for r in rows[1:]]
    return "\n".join(out)


def ocr_text(page):
    try:
        tp = page.get_textpage_ocr(dpi=OCR_DPI, full=True, language="eng")
        return page.get_text("text", textpage=tp).strip()
    except Exception as e:  # tesseract missing
        return f"[OCR failed: {e}]"


def page_text(page):
    """Returns (native_text, ocr_text, source). Catalogs often bake spec bullets into
    images even on 'native' pages, so OCR always runs; native text kept for exact numbers."""
    native = page.get_text("text").strip()
    return native, ocr_text(page), ("native+ocr" if len(native) >= 40 else "ocr")


def extract(pdf: Path, out_root: Path, images=True, render_dpi=RENDER_DPI):
    out = out_root / slugify(pdf.stem)
    (out / "images").mkdir(parents=True, exist_ok=True)
    (out / "pages").mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(pdf)
    seen, pages, md = set(), [], [f"# {pdf.name}\n"]
    for page in doc:
        n = page.number + 1
        native, text, src = page_text(page)
        tables = []
        if native:
            try:
                for t in page.find_tables().tables:
                    tables.append(t.extract())
            except Exception:
                pass
        imgs = []
        if images:
            for i, info in enumerate(page.get_images(full=True)):
                xref = info[0]
                try:
                    pix = doc.extract_image(xref)
                except Exception:
                    continue
                if min(pix["width"], pix["height"]) < MIN_IMG_PX:
                    continue
                h = hashlib.md5(pix["image"]).hexdigest()
                if h in seen:
                    continue
                seen.add(h)
                fn = f"p{n:02d}_{i}.{pix['ext']}"
                (out / "images" / fn).write_bytes(pix["image"])
                imgs.append({"file": f"images/{fn}", "w": pix["width"], "h": pix["height"]})
        page.get_pixmap(dpi=render_dpi).save(out / "pages" / f"page_{n:02d}.png")
        pages.append({"page": n, "source": src, "text": text, "native_text": native,
                      "tables": tables, "images": imgs})
        md.append(f"\n## Page {n} ({src})\n\n{text}\n")
        for t in tables:
            md.append("\n" + table_to_md(t) + "\n")
    (out / "pages.json").write_text(json.dumps(pages, indent=1, ensure_ascii=False))
    (out / "content.md").write_text("\n".join(md))
    nimg = sum(len(p["images"]) for p in pages)
    print(f"{pdf.name}: {doc.page_count} pages, {nimg} images, "
          f"{sum(p['source']=='ocr' for p in pages)} scan-only pages -> {out}")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    src = Path(args[0] if args else "reference_assets/AHC present catalogues")
    out = Path(args[1] if len(args) > 1 else "extracted")
    for pdf in sorted(src.glob("*.pdf")):
        extract(pdf, out)
    if "--refs" in sys.argv:
        for pdf in sorted(Path("reference_assets/Other brand catalogue (for reference)").glob("*.pdf")):
            extract(pdf, out / "_reference", images=False, render_dpi=40)


if __name__ == "__main__":
    main()
